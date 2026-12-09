import fs from "node:fs";
import path from "node:path";

import Database from "better-sqlite3";
import chalk from "chalk";

import { app } from "@/core/state.js";
import { lazyRequire } from "@/core/util.js";
const createClient = lazyRequire("@libsql/client", "createClient");
const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "database.json"); // hanya untuk impor data lama (npm run migrate)
const SQLITE_PATH = path.join(DATA_DIR, "database.sqlite");
let turso = null;
let tursoBroken = false; // Turso dikonfigurasi tapi klien gagal dibuat
let isTableReady = false;
let writeTimeout = null;
let retryTimeout = null;
const RETRY_CONFIG = {
  MAX_ATTEMPTS: 3,
  BASE_DELAY: 1500,
  isRetrying: false,
  pendingData: null
};

function getTursoClient() {
  if (turso) return turso;
  const config = { ...(app.config?.turso || {}) };
  if (process.env.TURSO_URL) config.url = process.env.TURSO_URL;
  if (process.env.TURSO_TOKEN) config.token = process.env.TURSO_TOKEN;
  if (
    !config.url ||
    (!config.token && !config.url.startsWith("file:")) ||
    config.enabled === false
  ) {
    return null;
  }
  try {
    tursoBroken = false;
    turso = createClient({
      url: config.url,
      ...(config.token ? { authToken: config.token } : {})
    });
    return turso;
  } catch (err) {
    if (!tursoBroken) console.error(chalk.red("[ TURSO CLIENT ERROR ]"), err.message);
    tursoBroken = true;
    turso = null;
    return null;
  }
}
async function initTursoTable(client) {
  if (!client || isTableReady) return;
  try {
    await client.execute("CREATE TABLE IF NOT EXISTS bot_db (key TEXT PRIMARY KEY, value TEXT)"); // snapshot lama (hanya dibaca untuk impor)
    await client.execute(
      "CREATE TABLE IF NOT EXISTS rows (col TEXT NOT NULL, id TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY (col, id))"
    );
    isTableReady = true;
  } catch (err) {
    console.error(chalk.red("[ TURSO TABLE INIT ERROR ]"), err.message);
  }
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

function writeToSqlite(data) {
  const d = openSqlite(),
    up = d.prepare(
      "INSERT INTO rows (col, id, value) VALUES (?,?,?) ON CONFLICT(col,id) DO UPDATE SET value=excluded.value"
    ),
    del = d.prepare("DELETE FROM rows WHERE col=? AND id=?");
  const next = new Map();
  for (const [col, val] of Object.entries(data || {})) {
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
async function migrateToSqlite({ force = false } = {}) {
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
    inventory: {
      ores: {
        coal: 0,
        stone: 0,
        iron: 0,
        gold: 0,
        diamond: 0,
        platinum: 0
      },
      nature: {
        wood: 0,
        leather: 0,
        spice: 0,
        water_jug: 0,
        bait: 0
      },
      fruit: {
        strawberry: 0,
        banana: 0,
        grape: 0,
        apple: 0,
        orange: 0
      },
      vegetable: {
        carrot: 0,
        potato: 0,
        cabbage: 0,
        onion: 0,
        tomato: 0,
        corn: 0
      },
      fish: {
        anchovy: 0,
        catfish: 0,
        carp: 0,
        tuna: 0,
        salmon: 0,
        swordfish: 0,
        pufferfish: 0,
        squid: 0,
        shrimp: 0,
        clownfish: 0
      },
      food: {
        bread: 0,
        rice: 0,
        grilled_fish: 0,
        steak: 0,
        fruit_salad: 0,
        roast_chicken: 0
      },
      drink: {
        water: 0,
        juice: 0,
        herbal_tea: 0,
        mana_potion: 0,
        elixir: 0
      },
      tools: {
        pickaxe_iron: 0,
        pickaxe_diamond: 0,
        rod_wood: 0,
        rod_premium: 0
      },
      weapon: {
        sword_stone: 0,
        sword_iron: 0,
        sword_diamond: 0,
        sword_light: 0,
        sword_dark: 0
      },
      armor: {
        armor_leather: 0,
        armor_iron: 0,
        armor_crystal: 0
      },
      crate: {
        common: 0,
        uncommon: 0,
        legendary: 0,
        mythic: 0,
        secret: 0
      }
    },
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
/* ---------- Turso = sumber utama; SQLite lokal (data/database.sqlite) = fallback & cache ---------- */
const remote = new Map(); // key -> value terakhir yang pasti ada di Turso
let remoteFullSync = false; // true bila Turso sempat tak terjangkau → sinkron penuh saat tersambung lagi
let remoteState = "off"; // off | online | offline
const sep = "\u0000";
const BATCH = 100;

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
  function up(c, i, v) {
    return stmts.push({
      sql: "INSERT INTO rows (col, id, value) VALUES (?,?,?) ON CONFLICT(col,id) DO UPDATE SET value=excluded.value",
      args: [c, i, v]
    });
  }
  function del(c, i) {
    return stmts.push({ sql: "DELETE FROM rows WHERE col=? AND id=?", args: [c, i] });
  }
  if (remoteFullSync) {
    const res = await client.execute("SELECT col, id FROM rows");
    const have = new Set(res.rows.map(r => r.col + sep + r.id));
    for (const k of have)
      if (!next.has(k)) {
        const [c, i] = k.split(sep);
        del(c, i);
      }
    for (const [k, v] of next) {
      const [c, i] = k.split(sep);
      up(c, i, v);
    }
  } else {
    for (const [k, v] of next)
      if (remote.get(k) !== v) {
        const [c, i] = k.split(sep);
        up(c, i, v);
      }
    for (const k of remote.keys())
      if (!next.has(k)) {
        const [c, i] = k.split(sep);
        del(c, i);
      }
  }
  for (let i = 0; i < stmts.length; i += BATCH)
    await client.batch(stmts.slice(i, i + BATCH), "write");
  remote.clear();
  for (const [k, v] of next) remote.set(k, v);
  remoteFullSync = false;
  return stmts.length;
}

const db = {
  async read() {
    const client = getTursoClient();
    if (client) {
      try {
        let rows = await remoteLoad(client);
        if (rows.length && localDirty()) {
          // Turso sempat mati dan ada perubahan lokal → lokal menang, dorong ke Turso
          const local = { ...EMPTY(), ...readFromSqlite() };
          const { next } = writeToSqlite(local);
          remoteFullSync = true;
          await remoteFlush(client, next);
          localDirty(false);
          console.log(
            chalk.green(
              `[ DATABASE ] Perubahan offline disinkronkan ke Turso (${next.size} baris).`
            )
          );
          remoteState = "online";
          return local;
        }
        if (!rows.length) {
          // Turso masih kosong → isi dari snapshot Turso lama / SQLite lokal / database.json
          let seed = null,
            from = "";
          try {
            const r = await client.execute({
              sql: "SELECT value FROM bot_db WHERE key = ?",
              args: ["data"]
            });
            if (r.rows[0]?.value) {
              seed = JSON.parse(r.rows[0].value);
              from = "snapshot Turso lama";
            }
          } catch {}
          if (!seed && sqliteCount() > 0) {
            seed = readFromSqlite();
            from = "SQLite lokal";
          }
          if (!seed) {
            seed = readLegacyJson();
            from = "database.json";
          }
          if (seed) {
            const { next } = writeToSqlite({ ...EMPTY(), ...seed }); // normalisasi + cache lokal
            remoteFullSync = true;
            await remoteFlush(client, next);
            localDirty(false);
            console.log(chalk.green(`[ DATABASE ] Turso diisi dari ${from} (${next.size} baris).`));
            rows = await remoteLoad(client);
          }
        }
        const data = { ...EMPTY(), ...rowsToData(rows) };
        writeToSqlite(data); // cache lokal = salinan Turso (dipakai bila Turso mati)
        remote.clear();
        for (const r of rows) remote.set(r.col + sep + r.id, r.value);
        remoteState = "online";
        console.log(
          chalk.green(
            `[ DATABASE ] Memuat data dari Turso (${rows.length} baris); fallback lokal: ${path.relative(process.cwd(), SQLITE_PATH)}.`
          )
        );
        return data;
      } catch (err) {
        remoteState = "offline";
        remoteFullSync = true;
        console.error(
          chalk.red(
            `[ TURSO TIDAK TERJANGKAU ] ${err.message} — fallback ke database lokal, sinkron otomatis saat Turso kembali.`
          )
        );
      }
    }
    if (sqliteCount() === 0) {
      const m = await migrateToSqlite();
      if (m.migrated)
        console.log(
          chalk.green(`[ DATABASE ] Data lama (${m.from}) dipindah ke SQLite (${m.rows} baris).`)
        );
    }
    const data = { ...EMPTY(), ...readFromSqlite() };
    console.log(
      chalk.green(
        `[ DATABASE ] ${client ? "Mode fallback — " : ""}SQLite lokal: ${path.relative(process.cwd(), SQLITE_PATH)} (${lastWritten.size} baris).`
      )
    );
    return data;
  },
  status() {
    return { mode: remoteState, pending: remoteFullSync || Boolean(RETRY_CONFIG.pendingData) };
  },
  write(data) {
    if (writeTimeout) clearTimeout(writeTimeout);
    writeTimeout = setTimeout(async () => {
      await db.writeImmediate(data || app.db);
    }, 250);
    return Promise.resolve(true);
  },
  async writeImmediate(data) {
    const payload = data || app.db || {};
    let next;
    try {
      ({ next } = writeToSqlite(payload));
    } catch (e) {
      console.error(chalk.red("[ SQLITE WRITE ERROR ]:"), e.message);
      return;
    }
    const client = getTursoClient();
    if (!client) {
      if (tursoBroken) {
        remoteState = "offline";
        remoteFullSync = true;
        try {
          localDirty(true);
        } catch {}
        RETRY_CONFIG.pendingData = payload;
        db.scheduleRetry();
      }
      return;
    }
    try {
      const n = await remoteFlush(client, next);
      if (remoteState === "offline")
        console.log(chalk.green(`[ TURSO ] Tersambung kembali, ${n} perubahan disinkronkan.`));
      remoteState = "online";
      RETRY_CONFIG.pendingData = null;
      localDirty(false);
    } catch (err) {
      if (remoteState !== "offline")
        console.warn(
          chalk.yellow(
            `[ TURSO OFFLINE ] ${err.message} — data aman di SQLite lokal, dicoba lagi otomatis.`
          )
        );
      remoteState = "offline";
      remoteFullSync = true;
      try {
        localDirty(true);
      } catch {}
      RETRY_CONFIG.pendingData = payload;
      db.scheduleRetry();
    }
  },
  scheduleRetry() {
    if (retryTimeout) return;
    retryTimeout = setTimeout(async () => {
      retryTimeout = null;
      if (!RETRY_CONFIG.pendingData && !app.db) return;
      console.log(chalk.cyan("[ RETRY QUEUE ] Mencoba sinkronisasi ulang database ke Turso..."));
      try {
        const dataToSave = RETRY_CONFIG.pendingData || app.db;
        RETRY_CONFIG.pendingData = null;
        await db.writeImmediate(dataToSave);
      } catch (e) {
        console.error(chalk.red("[ RETRY QUEUE FAILED ]:"), e.message);
      }
    }, 15e3);
  },
  ensureUser(jid, name = "User") {
    if (!app.db) return;
    if (!app.db.user) app.db.user = {};
    if (!app.db.user[jid]) {
      app.db.user[jid] = DEFAULT_USER(name);
    }
    const u = app.db.user[jid];
    if (!u.name) u.name = name;
    if (u.banned === undefined) u.banned = false;
    if (u.banReason === undefined) u.banReason = "";
    if (u.registered === undefined) u.registered = false;
    if (u.registeredAt === undefined) u.registeredAt = null;
    if (u.limit === undefined) u.limit = app.config?.defaultLimit || 20;
    if (u.hits === undefined) u.hits = 0;
    if (!u.premium) {
      u.premium = {
        status: false,
        expiredAt: null
      };
    }
    if (!u.cooldown) {
      u.cooldown = {
        daily: 0,
        adventure: 0,
        mine: 0,
        fish: 0,
        rest: 0
      };
    }
    if (!u.afk) {
      u.afk = {
        status: false,
        reason: "",
        time: 0
      };
    }
  },
  ensureGroup(jid) {
    if (!app.db) return;
    if (!app.db.group) app.db.group = {};
    if (!app.db.group[jid]) {
      app.db.group[jid] = DEFAULT_GROUP(jid);
    }
    const g = app.db.group[jid];
    if (g.bans === undefined) g.bans = false;
    if (g.mute === undefined) g.mute = false;
    if (g.welcome === undefined) g.welcome = false;
    if (g.antilink === undefined) g.antilink = false;
    if (g.nsfw === undefined) g.nsfw = false;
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
  for (const [k, v] of Object.entries(patch || {})) {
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
  /** Tulis ke disk/Turso sekarang juga. */
  flush() {
    return db.writeImmediate(app.db);
  }
});

globalThis.db = db;

export default db;

export { readLegacyJson, migrateToSqlite };
