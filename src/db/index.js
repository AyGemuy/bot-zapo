import fs from "node:fs";
import { defaultInventory, ensure as rpgEnsure } from "@/rpg/core.js";
import path from "node:path";
import { pathToFileURL } from "node:url";

import Database, { sqliteDriver } from "@/db/sqlite.js";
import chalk from "chalk";

import { app } from "@/core/state.js";
import { lazyRequire } from "@/helper/utils/util.js";
import { DATA } from "@/core/paths.js";
const createClient = lazyRequire("@libsql/client", "createClient");
const DATA_DIR = DATA;
const DB_PATH = path.join(DATA_DIR, "database.json"); // hanya untuk impor data lama (npm run migrate)
const SQLITE_PATH = path.join(DATA_DIR, "database.sqlite");
let turso = null;
let isTableReady = false;
let writeTimeout = null;
let retryTimeout = null;
const RETRY_CONFIG = {
  MAX_ATTEMPTS: 3
};

let tursoUrl = null;
function tursoConfigured() {
  const c = app.config?.turso ?? {};
  return Boolean(c.url && (c.token || c.url.startsWith("file:")) && c.enabled !== false);
}
function getTursoClient() {
  if (!tursoConfigured()) return null;
  const config = { ...app.config.turso };
  if (turso && tursoUrl === config.url) return turso;
  try {
    tursoUrl = config.url;
    isTableReady = false;
    turso = createClient({
      url: config.url,
      ...(config.token ? { authToken: config.token } : {})
    });
    return turso;
  } catch (err) {
    console.error(chalk.red("[ TURSO CLIENT ERROR ]"), err.message);
    turso = null;
    return null;
  }
}
async function initTursoTable(client) {
  if (!client || isTableReady) return;
  await client.execute("CREATE TABLE IF NOT EXISTS bot_db (key TEXT PRIMARY KEY, value TEXT)"); // snapshot lama (hanya dibaca untuk impor)
  await client.execute(
    "CREATE TABLE IF NOT EXISTS rows (col TEXT NOT NULL, id TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (col, id))"
  );
  isTableReady = true;
}

/* ---------- penyimpanan lokal: SQLite per-baris (pengganti satu file JSON global) ----------
   app.db = { user:{jid:{…}}, group:{…}, … }  →  tabel rows(col, id, value). Hanya baris yang berubah yang ditulis.
   Nilai bertipe Map/Set/fungsi/timer TIDAK disimpan: struktur seperti itu tetap hidup di memori `app` (app.caches, app.jadibot, …). */
function EMPTY() {
  return { user: {}, group: {}, cmd: {}, stats: {}, totalHits: 0 };
}
let sql = null;
const lastWritten = new Map(); // "col\u0000id" -> string terakhir yang tersimpan (deteksi perubahan)

function openSqlite() {
  if (sql) return sql;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  sql = new Database(SQLITE_PATH);
  sql.pragma("journal_mode = WAL");
  sql.pragma("synchronous = NORMAL");
  sql.pragma("cache_size = -4096"); // ±4 MB cache halaman
  sql.pragma("temp_store = FILE"); // tabel sementara di disk, bukan RAM
  sql.pragma("mmap_size = 0");
  sql.pragma("journal_size_limit = 8388608"); // batasi file WAL ±8 MB
  sql.pragma("wal_autocheckpoint = 200");
  sql.exec(
    "CREATE TABLE IF NOT EXISTS rows (col TEXT NOT NULL, id TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (col, id)) WITHOUT ROWID"
  );
  return sql;
}

function plain(obj) {
  // serialisasi untuk DB: buang Map/Set/fungsi/timer/socket, bigint → string, Buffer besar dilewati
  const seen = new WeakSet();
  return JSON.stringify(obj, (key, value) => {
    if (typeof value === "bigint") return value.toString();
    if (typeof value === "function" || typeof value === "symbol") return undefined;
    if (value === null || typeof value !== "object") return value;
    if (value instanceof Map || value instanceof Set) return undefined;
    if (Buffer.isBuffer(value)) return value.length > 64 * 1024 ? undefined : value.toJSON();
    const cn = value.constructor?.name;
    if (
      cn === "Timeout" ||
      cn === "Immediate" ||
      cn === "Socket" ||
      cn === "TLSSocket" ||
      cn === "EventEmitter" ||
      cn === "ClientRequest" ||
      cn === "IncomingMessage" ||
      cn === "Agent" ||
      typeof value.then === "function" ||
      typeof value.pipe === "function"
    )
      return undefined;
    if (seen.has(value)) return undefined;
    seen.add(value);
    return value;
  });
}

function localDirty(v) {
  // penanda: ada perubahan lokal yang belum sampai ke Turso (bertahan walau proses restart)
  const d = openSqlite();
  d.exec("CREATE TABLE IF NOT EXISTS sync (k TEXT PRIMARY KEY, v TEXT)");
  if (v === undefined) return d.prepare("SELECT v FROM sync WHERE k='dirty'").get()?.v === "1";
  d.prepare(
    "INSERT INTO sync (k,v) VALUES ('dirty',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v"
  ).run(v ? "1" : "0");
}
function sqliteCount() {
  return openSqlite().prepare("SELECT COUNT(*) n FROM rows").get().n;
}

function readFromSqlite() {
  const out = EMPTY();
  lastWritten.clear();
  for (const r of openSqlite().prepare("SELECT col, id, value FROM rows").iterate()) {
    lastWritten.set(r.col + "\u0000" + r.id, r.value);
    if (r.col === "_meta") {
      try {
        out[r.id] = JSON.parse(r.value);
      } catch {}
      continue;
    }
    try {
      (out[r.col] ||= {})[r.id] = JSON.parse(r.value);
    } catch {}
  }
  return out;
}

/** app.db → Map "col\u0000id" -> JSON (satu baris per dokumen) */
function snapshot(data) {
  const next = new Map();
  for (const [col, val] of Object.entries(data ?? {})) {
    if (val instanceof Map || val instanceof Set || typeof val === "function" || val === undefined)
      continue;
    if (val && typeof val === "object" && !Array.isArray(val)) {
      for (const [id, v] of Object.entries(val)) {
        const j = plain(v);
        if (j !== undefined) next.set(col + "\u0000" + id, j);
      }
    } else {
      const j = plain(val);
      if (j !== undefined) next.set("_meta\u0000" + col, j);
    }
  }
  return next;
}

function writeToSqlite(data) {
  const d = openSqlite(),
    up = d.prepare(
      "INSERT INTO rows (col, id, value) VALUES (?,?,?) ON CONFLICT(col,id) DO UPDATE SET value=excluded.value"
    ),
    del = d.prepare("DELETE FROM rows WHERE col=? AND id=?");
  const next = snapshot(data);
  let changed = 0;
  d.transaction(() => {
    for (const [k, j] of next)
      if (lastWritten.get(k) !== j) {
        const [c, i] = k.split("\u0000");
        up.run(c, i, j);
        lastWritten.set(k, j);
        changed++;
      }
    for (const k of [...lastWritten.keys()])
      if (!next.has(k)) {
        const [c, i] = k.split("\u0000");
        del.run(c, i);
        lastWritten.delete(k);
        changed++;
      }
  })();
  return { changed, next };
}

function readLegacyJson() {
  try {
    if (!fs.existsSync(DB_PATH)) return null;
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return raw.trim() ? JSON.parse(raw) : null;
  } catch (e) {
    console.error(chalk.red("[ JSON LAMA RUSAK ]:"), e.message);
    return null;
  }
}
/** Impor database.json (dan, bila ada, snapshot Turso) ke SQLite. Aman diulang: hanya mengisi bila SQLite masih kosong, kecuali force. */
async function toSqlite({ force = false } = {}) {
  if (!force && sqliteCount() > 0)
    return { migrated: false, reason: "SQLite sudah berisi data", rows: sqliteCount() };
  let src = readLegacyJson(),
    from = "database.json";
  if (!src) {
    const client = getTursoClient();
    if (client) {
      try {
        await initTursoTable(client);
        const r = await client.execute({
          sql: "SELECT value FROM bot_db WHERE key = ?",
          args: ["data"]
        });
        if (r.rows[0]?.value) {
          src = JSON.parse(r.rows[0].value);
          from = "Turso";
        }
      } catch (e) {
        console.error(chalk.yellow("[ MIGRATE ] Turso tidak terbaca:"), e.message);
      }
    }
  }
  if (!src) return { migrated: false, reason: "tidak ada data lama", rows: 0 };
  writeToSqlite({ ...EMPTY(), ...src });
  return { migrated: true, from, rows: sqliteCount() };
}
function DEFAULT_USER(name = "User") {
  return {
    name,
    ownerAcces: false,
    registered: false,
    registeredAt: null,
    banned: false,
    banReason: "",
    premium: {
      status: false,
      expiredAt: null
    },
    limit: app.config?.defaultLimit || 20,
    hits: 0,
    level: 1,
    exp: 0,
    hp: 100,
    hpMax: 100,
    mana: 50,
    manaMax: 50,
    atk: 10,
    def: 5,
    money: 1e5,
    mcoin: 0,
    equipped: {
      weapon: null,
      armor: null
    },
    inventory: defaultInventory(),
    cooldown: {
      daily: 0,
      adventure: 0,
      mine: 0,
      fish: 0,
      rest: 0
    },
    afk: {
      status: false,
      reason: "",
      time: 0
    },
    createdAt: Date.now()
  };
}
function DEFAULT_GROUP(jid = "") {
  return {
    from: jid,
    config: {},
    bans: false,
    mute: false,
    welcome: false,
    leave: false,
    antilink: false,
    antidelete: false,
    nsfw: false
  };
}
/* ---------- penyimpanan ----------
   Turso dikonfigurasi : Turso penyimpanan data bot; tidak ada database lokal selama Turso sehat.
                         Saat Turso error, data ditulis ke cadangan better-sqlite3 (data/database.sqlite);
                         setelah tersambung, isinya didorong ke Turso lalu berkas cadangan dihapus.
   Turso tidak diisi    : SQLite lokal (data/database.sqlite), supaya data tidak hilang saat restart. */
const remote = new Map(); // key -> value terakhir yang pasti ada di Turso
let loaded = false; // isi Turso sudah dibaca; sebelum itu TIDAK BOLEH menulis/menghapus di Turso
let remoteState = "off"; // off | online | offline
let lastError = "";
let queue = Promise.resolve(); // penulisan diantrekan, tidak saling tumpang tindih
const sep = "\u0000";
const BATCH = 100;
const RETRY_MS = 15e3;

async function remoteLoad(client) {
  let lastErr;
  for (let i = 1; i <= RETRY_CONFIG.MAX_ATTEMPTS; i++) {
    try {
      await initTursoTable(client);
      const res = await client.execute("SELECT col, id, value FROM rows");
      return res.rows.map(r => ({ col: String(r.col), id: String(r.id), value: String(r.value) }));
    } catch (err) {
      lastErr = err;
      console.error(
        chalk.yellow(`[ TURSO READ ATTEMPT ${i}/${RETRY_CONFIG.MAX_ATTEMPTS} GAGAL ]: `),
        err.message
      );
      if (i < RETRY_CONFIG.MAX_ATTEMPTS) await new Promise(r => setTimeout(r, 1e3 * i));
    }
  }
  throw lastErr;
}
function rowsToData(rows) {
  const out = EMPTY();
  for (const r of rows) {
    try {
      const v = JSON.parse(r.value);
      if (r.col === "_meta") out[r.id] = v;
      else (out[r.col] ||= {})[r.id] = v;
    } catch {}
  }
  return out;
}
async function remoteFlush(client, next) {
  await initTursoTable(client);
  const stmts = [];
  for (const [k, v] of next)
    if (remote.get(k) !== v) {
      const [c, i] = k.split(sep);
      stmts.push({
        sql: "INSERT INTO rows (col, id, value) VALUES (?,?,?) ON CONFLICT(col,id) DO UPDATE SET value=excluded.value",
        args: [c, i, v]
      });
    }
  for (const k of remote.keys())
    if (!next.has(k)) {
      const [c, i] = k.split(sep);
      stmts.push({ sql: "DELETE FROM rows WHERE col=? AND id=?", args: [c, i] });
    }
  for (let i = 0; i < stmts.length; i += BATCH)
    await client.batch(stmts.slice(i, i + BATCH), "write");
  remote.clear();
  for (const [k, v] of next) remote.set(k, v);
  return stmts.length;
}

/* ---------- cadangan lokal saat Turso error ---------- */
let fallbackUsed = false; // berkas lokal saat ini adalah cadangan buatan kita (boleh dihapus setelah sinkron)

function syncFlag(k, v) {
  const d = openSqlite();
  d.exec("CREATE TABLE IF NOT EXISTS sync (k TEXT PRIMARY KEY, v TEXT)");
  if (v === undefined) return d.prepare("SELECT v FROM sync WHERE k=?").get(k)?.v === "1";
  d.prepare("INSERT INTO sync (k,v) VALUES (?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").run(k, v ? "1" : "0");
}

/** partial = isi memori belum pernah digabung dengan Turso, jadi saat digabung nanti dokumen Turso yang menang */
function writeFallback(payload) {
  try {
    if (!fallbackUsed) {
      const existed = fs.existsSync(SQLITE_PATH) && sqliteCount() > 0;
      if (existed) readFromSqlite(); // isi cache agar baris usang ikut dirapikan
      else lastWritten.clear();
      // berkas lama yang tidak "dirty" (sisa sebelum Turso) juga tidak boleh menimpa data Turso
      openSqlite();
      if (!loaded && !(existed && localDirty())) syncFlag("partial", true);
      fallbackUsed = true;
    }
    writeToSqlite(payload);
    localDirty(true);
    return true;
  } catch (e) {
    console.error(chalk.red("[ SQLITE CADANGAN GAGAL ]:"), e.message);
    return false;
  }
}

function removeFiles(file) {
  for (const f of [file, `${file}-wal`, `${file}-shm`]) fs.rmSync(f, { force: true });
}
function dropLocal() {
  try {
    sql?.close();
  } catch {}
  sql = null;
  lastWritten.clear();
  fallbackUsed = false;
  removeFiles(SQLITE_PATH);
}

/** gabungkan `src` ke `dst` per dokumen (dokumen di `src` menang) */
function overlay(dst, src) {
  for (const [col, val] of Object.entries(src)) {
    if (val && typeof val === "object" && !Array.isArray(val))
      dst[col] = Object.assign(dst[col] && typeof dst[col] === "object" ? dst[col] : {}, val);
    else dst[col] = val;
  }
  return dst;
}

/* Embedded replica (Quickstart resmi @libsql/client): berkas lokal yang disinkronkan dari Turso, dipakai untuk MEMBACA.
   Penulisan tetap lewat klien remote: pada mode replica paket libsql menjalankan query secara sinkron,
   sehingga menulis lewat replica akan menahan event loop bot selama menunggu server. */
const REPLICA_PATH = path.join(DATA_DIR, "turso-replica.db");
let replica = null;
async function readReplica() {
  const c = app.config.turso;
  if (c.replica !== true) {
    // replica = berkas database lokal; tanpa replica: true sisa berkasnya dibersihkan
    for (const f of [REPLICA_PATH, `${REPLICA_PATH}-info`]) removeFiles(f);
    return null;
  }
  if ( !/^(libsql|https?|wss?):/i.test(c.url)) return null;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    replica ||= createClient({
      url: pathToFileURL(REPLICA_PATH).href,
      syncUrl: c.url,
      authToken: c.token,
      syncInterval: Number(c.syncInterval) || 60 // detik
    });
    await replica.sync();
    const res = await replica.execute("SELECT col, id, value FROM rows");
    return res.rows.map(r => ({ col: String(r.col), id: String(r.id), value: String(r.value) }));
  } catch (e) {
    console.warn(chalk.yellow(`[ TURSO REPLICA ] ${e.message} — membaca langsung dari server.`));
    try {
      replica?.close();
    } catch {}
    replica = null;
    return null;
  }
}

/** Baca Turso. Sekali jalan: pindahkan data lama (SQLite / database.json / snapshot) ke Turso. */
async function loadRemote(client) {
  const rows = (await readReplica()) ?? (await remoteLoad(client));
  remote.clear();
  for (const r of rows) remote.set(r.col + sep + r.id, r.value);
  let data = rowsToData(rows);
  const hasLocal = fs.existsSync(SQLITE_PATH);
  let seed = null,
    from = "";
  let partial = false;
  if (hasLocal && sqliteCount() > 0 && (localDirty() || !rows.length)) {
    partial = syncFlag("partial");
    seed = readFromSqlite();
    from = "SQLite lokal";
  } else if (!rows.length) {
    try {
      const r = await client.execute({ sql: "SELECT value FROM bot_db WHERE key = ?", args: ["data"] });
      if (r.rows[0]?.value) {
        seed = JSON.parse(r.rows[0].value);
        from = "snapshot Turso lama";
      }
    } catch {}
    if (!seed) {
      seed = readLegacyJson();
      from = "database.json";
    }
  }
  if (seed) {
    data = partial ? overlay(seed, data) : overlay(data, seed);
    await remoteFlush(client, snapshot(data));
    if (from === "SQLite lokal") dropLocal(); // sudah aman di Turso
    console.log(chalk.green(`[ DATABASE ] Data dari ${from} dipindah ke Turso (${remote.size} baris).`));
  }
  return data;
}

function markOffline(err) {
  lastError = err?.message || String(err);
  if (remoteState !== "offline")
    console.warn(
      chalk.yellow(`[ TURSO ERROR ] ${lastError} — sementara disimpan di SQLite lokal, dicoba lagi otomatis.`)
    );
  remoteState = "offline";
  db.scheduleRetry();
}

async function flushRemote(payload) {
  try {
    const client = getTursoClient();
    if (!client) throw new Error("klien Turso gagal dibuat");
    if (!loaded) {
      // Turso baru bisa dibaca setelah bot berjalan: isi Turso menang atas dokumen bawaan yang dibuat di memori
      overlay(payload, await loadRemote(client));
      loaded = true;
    }
    const n = await remoteFlush(client, snapshot(payload));
    if (fallbackUsed) dropLocal();
    if (remoteState === "offline")
      console.log(chalk.green(`[ TURSO ] Tersambung kembali, ${n} perubahan disinkronkan.`));
    remoteState = "online";
    lastError = "";
    return true;
  } catch (err) {
    markOffline(err);
    writeFallback(payload);
    return false;
  }
}

const db = {
  async read() {
    if (tursoConfigured()) {
      try {
        const client = getTursoClient();
        if (!client) throw new Error("klien Turso gagal dibuat");
        const data = await loadRemote(client);
        loaded = true;
        remoteState = "online";
        console.log(chalk.green(`[ DATABASE ] Turso: ${remote.size} baris dimuat.`));
        return data;
      } catch (err) {
        loaded = false;
        markOffline(err);
        if (!fs.existsSync(SQLITE_PATH) || !sqliteCount()) return EMPTY();
        const data = { ...EMPTY(), ...readFromSqlite() };
        console.log(chalk.yellow(`[ DATABASE ] Memakai cadangan SQLite (${lastWritten.size} baris).`));
        return data;
      }
    }
    if (sqliteCount() === 0) {
      const m = await toSqlite();
      if (m.migrated)
        console.log(
          chalk.green(`[ DATABASE ] Data lama (${m.from}) dipindah ke SQLite (${m.rows} baris).`)
        );
    }
    const data = { ...EMPTY(), ...readFromSqlite() };
    console.log(
      chalk.green(
        `[ DATABASE ] Turso tidak dikonfigurasi — SQLite lokal: ${path.relative(process.cwd(), SQLITE_PATH)} (${lastWritten.size} baris).`
      )
    );
    return data;
  },
  status() {
    return { mode: remoteState, pending: remoteState === "offline" || Boolean(writeTimeout), error: lastError };
  },
  /** Ringkasan untuk perintah .database */
  async info() {
    const size = m => [...m].reduce((n, [, v]) => n + Buffer.byteLength(v), 0);
    if (!tursoConfigured()) {
      const local = snapshot(app.db);
      return { engine: "SQLite lokal", mode: "off", rows: local.size, bytes: size(local), ping: null, url: "-", error: "" };
    }
    const out = { engine: "Turso", mode: remoteState, rows: remote.size, bytes: size(remote), ping: null, url: String(app.config.turso.url).replace(/^libsql:\/\//, ""), error: lastError };
    try {
      const t = Date.now();
      const r = await getTursoClient().execute("SELECT COUNT(*) AS n, COALESCE(SUM(LENGTH(value)),0) AS b FROM rows");
      out.ping = Date.now() - t;
      out.rows = Number(r.rows[0].n);
      out.bytes = Number(r.rows[0].b);
    } catch (e) {
      out.mode = "offline";
      out.error = e.message;
    }
    return out;
  },
  write(data) {
    // tidak di-reset tiap panggilan: pada bot ramai penulisan tetap jalan tiap 1 detik
    if (!writeTimeout)
      writeTimeout = setTimeout(() => {
        writeTimeout = null;
        db.writeImmediate(app.db || data).catch(() => {});
      }, 1e3);
    return Promise.resolve(true);
  },
  /** Tulis sekarang. true = tersimpan di tujuan utama; false = gagal (Turso error: ada di cadangan SQLite). */
  writeImmediate(data) {
    const run = async () => {
      const payload = data || app.db;
      if (!payload) return false;
      if (tursoConfigured()) return flushRemote(payload);
      try {
        writeToSqlite(payload);
        return true;
      } catch (e) {
        console.error(chalk.red("[ SQLITE WRITE ERROR ]:"), e.message);
        return false;
      }
    };
    return (queue = queue.then(run, run));
  },
  scheduleRetry() {
    if (retryTimeout) return;
    retryTimeout = setTimeout(() => {
      retryTimeout = null;
      if (app.db) db.writeImmediate(app.db).catch(() => {});
    }, RETRY_MS);
    retryTimeout.unref?.();
  },
  ensureUser(jid, name = "User") {
    if (!app.db) return;
    app.db.user ||= {};
    app.db.user[jid] ||= DEFAULT_USER(name);
    const u = app.db.user[jid];
    u.name ||= name;
    u.banned ??= false;
    u.banReason ??= "";
    u.registered ??= false;
    u.registeredAt ??= null;
    u.limit ??= app.config?.defaultLimit || 20;
    u.hits ??= 0;
    u.premium ||= {
      status: false,
      expiredAt: null
    };
    u.cooldown ||= {
      daily: 0,
      adventure: 0,
      mine: 0,
      fish: 0,
      rest: 0
    };
    rpgEnsure(u);
    u.afk ||= {
      status: false,
      reason: "",
      time: 0
    };
  },
  ensureGroup(jid) {
    if (!app.db) return;
    app.db.group ||= {};
    app.db.group[jid] ||= DEFAULT_GROUP(jid);
    const g = app.db.group[jid];
    g.bans ??= false;
    g.mute ??= false;
    g.welcome ??= false;
    g.antilink ??= false;
    g.nsfw ??= false;
  },
  resetAllLimits(defaultLimit = app.config?.defaultLimit || 20) {
    if (!app.db || !app.db.user) return 0;
    let count = 0;
    for (const jid in app.db.user) {
      const u = app.db.user[jid];
      if (!u.ownerAcces && !u.premium?.status) {
        u.limit = defaultLimit;
        count++;
      }
    }
    db.write(app.db);
    return count;
  },
  checkPremiumExpiry() {
    if (!app.db || !app.db.user) return 0;
    const now = Date.now();
    let count = 0;
    for (const jid in app.db.user) {
      const u = app.db.user[jid];
      if (
        u.premium?.status &&
        u.premium.expiredAt !== Number.MAX_SAFE_INTEGER &&
        u.premium.expiredAt <= now
      ) {
        u.premium.status = false;
        u.premium.expiredAt = null;
        count++;
      }
    }
    if (count > 0) db.write(app.db);
    return count;
  },
  DEFAULT_USER,
  DEFAULT_GROUP
};
/* ---------- API ringkas bergaya objek: db.get/create/save/update/delete/… ({ col, id, data }) ----------
   `db` juga global (seperti `app`): plugin cukup memakai `db` tanpa impor.
   Contoh:
     db.create({ col: "user", id: jid, data: { name: "Budi" } })      // buat bila belum ada
     db.save({ col: "game", id: chat, data: { turn: 1 } })             // gabung ke dokumen (replace: true = timpa)
     db.get({ col: "game", id: chat })  ·  db.has(...)  ·  db.delete({ col: "game", id: chat })
     db.update({ col: "user", id: jid, data: u => { u.exp += 10; } })  // atau objek patch
     db.inc({ col: "user", id: jid, key: "exp", by: 10 })              // juga mendukung "a.b" bersarang
     db.find({ col: "user", where: { banned: true } })                 // → { id, doc } | null
     db.filter({ col: "user", where: (u, id) => u.exp > 100, limit: 10 })  // → [{ id, doc }]
     db.count({ col }) · db.all({ col }) · db.clear({ col })
     db.col("game").save({ id, data })                                 // handle per koleksi
     db.user(jid, name) · db.group(jid)                                // dokumen user/grup yang sudah dipastikan ada
   Semua penulisan dijadwalkan otomatis (debounce 250 ms); db.flush() menulis seketika. */
const isObj = v => v && typeof v === "object" && !Array.isArray(v);
function merge(target, patch) {
  for (const [k, v] of Object.entries(patch ?? {})) {
    if (isObj(v) && isObj(target[k])) merge(target[k], v);
    else target[k] = isObj(v) ? merge({}, v) : v;
  }
  return target;
}
function colOf(col, create = false) {
  if (!col || typeof col !== "string")
    throw new TypeError("db: `col` (nama koleksi) wajib berupa string");
  app.db ||= EMPTY();
  if (create) app.db[col] = isObj(app.db[col]) ? app.db[col] : {};
  return app.db[col];
}
function idOf(id) {
  if (id === undefined || id === null || id === "") throw new TypeError("db: `id` wajib diisi");
  return String(id);
}
function pathGet(o, p) {
  return String(p)
    .split(".")
    .reduce((x, k) => x?.[k], o);
}
function pathSet(o, p, v) {
  const keys = String(p).split(".");
  const last = keys.pop();
  const host = keys.reduce((x, k) => (x[k] = isObj(x[k]) ? x[k] : {}), o);
  host[last] = v;
}
const matcher = where => {
  if (typeof where === "function") return where;
  if (!where) return () => true;
  return doc => Object.entries(where).every(([k, v]) => pathGet(doc, k) === v);
};
const resolveData = (data, doc) => (typeof data === "function" ? data(doc) : data);

Object.assign(db, {
  /** Ambil dokumen (atau `def`, bila tidak ada). */
  get({ col, id, def } = {}) {
    return colOf(col)?.[idOf(id)] ?? def;
  },
  has({ col, id } = {}) {
    return colOf(col) ? idOf(id) in colOf(col) : false;
  },
  /** Buat dokumen bila belum ada (tidak menimpa). `data` boleh objek atau fungsi (id) => objek. Mengembalikan dokumen. */
  create({ col, id, data = {} } = {}) {
    const c = colOf(col, true);
    const key = idOf(id);
    if (!c[key]) {
      c[key] = merge({}, typeof data === "function" ? data(key) : data);
      db.write();
    }
    return c[key];
  },
  /** Simpan dokumen: gabung ke yang ada (atau timpa dengan replace: true). Mengembalikan dokumen. */
  save({ col, id, data = {}, replace = false } = {}) {
    const c = colOf(col, true);
    const key = idOf(id);
    const val = resolveData(data, c[key]);
    c[key] = replace || !isObj(c[key]) ? merge({}, val) : merge(c[key], val);
    db.write();
    return c[key];
  },
  /** Ubah dokumen: `data` = objek patch atau fungsi (doc) => void|objek. `upsert` (default true) membuat bila belum ada. */
  update({ col, id, data = {}, upsert = true } = {}) {
    const c = colOf(col, true);
    const key = idOf(id);
    if (!c[key]) {
      if (!upsert) return null;
      c[key] = {};
    }
    if (typeof data === "function") {
      const out = data(c[key]);
      if (isObj(out) && out !== c[key]) c[key] = out;
    } else merge(c[key], data);
    db.write();
    return c[key];
  },
  /** Hapus dokumen. Mengembalikan true bila ada yang dihapus. */
  delete({ col, id } = {}) {
    const c = colOf(col);
    const key = idOf(id);
    if (!c || !(key in c)) return false;
    delete c[key];
    db.write();
    return true;
  },
  /** Tambah/kurangi angka pada `key` (mendukung "a.b"). Mengembalikan nilai baru. `min`/`max` opsional. */
  inc({ col, id, key, by = 1, min = -Infinity, max = Infinity } = {}) {
    const doc = db.create({ col, id });
    const v = Math.min(max, Math.max(min, (Number(pathGet(doc, key)) || 0) + by));
    pathSet(doc, key, v);
    db.write();
    return v;
  },
  /** Seluruh koleksi sebagai objek { id: dokumen } (referensi langsung — hati-hati saat mengubah). */
  all({ col } = {}) {
    return colOf(col, true);
  },
  /** Daftar [{ id, doc }] yang cocok. where = objek (cocok persis, "a.b" didukung) atau fungsi (doc, id) => boolean. */
  filter({ col, where, limit = Infinity, sort } = {}) {
    const ok = matcher(where);
    let out = Object.entries(colOf(col) || {})
      .filter(([id, doc]) => ok(doc, id))
      .map(([id, doc]) => ({ id, doc }));
    if (sort)
      out = out.sort((a, b) =>
        typeof sort === "function"
          ? sort(a.doc, b.doc)
          : (pathGet(b.doc, sort) ?? 0) - (pathGet(a.doc, sort) ?? 0)
      );
    return out.slice(0, limit);
  },
  find({ col, where } = {}) {
    return db.filter({ col, where, limit: 1 })[0] ?? null;
  },
  count({ col, where } = {}) {
    return where ? db.filter({ col, where }).length : Object.keys(colOf(col) || {}).length;
  },
  /** Kosongkan satu koleksi. Mengembalikan jumlah dokumen yang dibuang. */
  clear({ col } = {}) {
    const c = colOf(col);
    const n = c ? Object.keys(c).length : 0;
    if (n) {
      app.db[col] = {};
      db.write();
    }
    return n;
  },
  /** Handle per koleksi: db.col("game").save({ id, data }) */
  col(col) {
    const bind =
      fn =>
      (args = {}) =>
        fn({ ...args, col });
    return {
      get: bind(db.get),
      has: bind(db.has),
      create: bind(db.create),
      save: bind(db.save),
      update: bind(db.update),
      delete: bind(db.delete),
      inc: bind(db.inc),
      all: bind(db.all),
      filter: bind(db.filter),
      find: bind(db.find),
      count: bind(db.count),
      clear: bind(db.clear)
    };
  },
  /** Dokumen user/grup yang sudah dipastikan ada (+ nilai bawaan). */
  user(jid, name = "User") {
    db.ensureUser(jid, name);
    return app.db.user[jid];
  },
  group(jid) {
    db.ensureGroup(jid);
    return app.db.group[jid];
  },
  /** Tulis ke Turso/SQLite sekarang juga. */
  flush() {
    return db.writeImmediate(app.db);
  },
  /** Ringkasan modul penyimpanan: driver SQLite, jumlah baris, dan status Turso (untuk .modul & dashboard). */
  async status() {
    const out = { driver: "node", sqlitePath: SQLITE_PATH, rows: 0, dirty: false, turso: { configured: false, url: "", ok: false, latencyMs: null, error: "", replica: false } };
    try {
      out.driver = sqliteDriver();
    } catch {}
    try {
      out.rows = sqliteCount();
    } catch {}
    try {
      out.dirty = localDirty();
    } catch {}
    const c = app.config?.turso ?? {};
    out.turso.configured = tursoConfigured();
    out.turso.replica = Boolean(c.replica);
    out.turso.url = c.url ? String(c.url).replace(/\/\/[^@/]*@/, "//") : "";
    if (out.turso.configured) {
      const client = getTursoClient();
      if (!client) out.turso.error = "klien gagal dimuat";
      else {
        const t0 = Date.now();
        try {
          await client.execute("SELECT 1");
          out.turso.ok = true;
          out.turso.latencyMs = Date.now() - t0;
        } catch (e) {
          out.turso.error = String(e?.message ?? e).slice(0, 120);
        }
      }
    }
    return out;
  }
});

globalThis.db = db;

export default db;

export { readLegacyJson, toSqlite };
