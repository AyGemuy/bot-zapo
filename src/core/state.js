// Sumber kebenaran tunggal untuk state aplikasi. `app` juga global (globalThis.app): plugin tak perlu impor.
//
//   app.config            konfigurasi bot
//   app.db                data persisten in-memory (user, group, cmd, stats, ...) — API koleksi: global `db`
//   app.runtime.*         soket utama, loader, pool JID, lock event, status koneksi & pairing, web
//   app.jadibot.*         sub-bot: instance, timer reconnect, cache grup, status pairing web
//   app.caches.*          cache pesan / avatar / LID<->PN / grup / blocklist / presence / album (semua berbatas ukuran)
//   app.stores.*          store zapo (utama & jadibot) dan media processor
//   app.sessions.*        state sesi fitur (poll, voice changer, draft status, efek sticker/audio)
//   app.events            EventEmitter internal
//
// Semua cabang SELALU ada dengan nilai awal bertipe tetap (Map/Set/objek) — tidak perlu `x ||= new Map()` lagi.
// Nama global lama (`global.bot`, `msgStore`, ...) hanyalah alias getter/setter ke jalur di atas (lihat LEGACY_GLOBALS).
import { EventEmitter } from "node:events";

/** Map dengan batas ukuran (FIFO, entri terlama dibuang) + TTL opsional — mencegah cache tumbuh tanpa batas. */
class BoundedMap extends Map {
  constructor(max = 1000, ttlMs = 0) {
    super();
    this.max = max;
    this.ttlMs = ttlMs;
  }
  set(k, v) {
    if (super.has(k)) super.delete(k); // pindah ke posisi terbaru
    super.set(k, v);
    while (this.size > this.max) super.delete(this.keys().next().value);
    return this;
  }
  get(k) {
    const v = super.get(k);
    if (v !== undefined && this.ttlMs) {
      const t = v?.timestamp ?? v?.time ?? v?.at;
      if (typeof t === "number" && Date.now() - t > this.ttlMs) {
        super.delete(k);
        return undefined;
      }
    }
    return v;
  }
  prune(ttlMs = this.ttlMs) {
    if (!ttlMs) return 0;
    let n = 0;
    const lim = Date.now() - ttlMs;
    for (const [k, v] of super.entries()) {
      const t = v?.timestamp ?? v?.time ?? v?.at;
      if (typeof t === "number" && t < lim) {
        super.delete(k);
        n++;
      }
    }
    return n;
  }
}

const app = {
  config: undefined,
  db: undefined,
  runtime: {
    startTime: Date.now(),
    lastActivity: Date.now(),
    mainSock: null,
    conn: null,
    client: null,
    loader: null,
    jidPool: new Set(),
    copyNForward: undefined,
    presenceListenerAttached: false,
    eventLocks: new Set(),
    connection: { status: "starting", since: Date.now(), reason: null, code: null },
    pairing: {
      registered: null,
      mode: null,
      qr: null,
      qrAt: 0,
      required: false,
      code: null,
      codeAt: 0
    },
    migration: null,
    web: null
  },
  jadibot: {
    bots: new Map(),
    reconnectTimers: new Map(),
    timers: new Map(),
    groupCache: new Map(),
    starting: new Map(), // nomor -> instance yang baru dimulai (belum 'open'), agar bisa dihentikan
    pending: new Map() // nomor -> { mode, qr(dataURL), code, attempt, max, at } untuk halaman web
  },
  caches: {
    messages: new BoundedMap(1500, 6 * 3600e3),
    avatar: new BoundedMap(500),
    avatarTtlMs: 30 * 60 * 1000,
    lidToPhone: new BoundedMap(5000),
    phoneToLid: new BoundedMap(5000),
    group: new BoundedMap(400, 30 * 60e3),
    groupMeta: new BoundedMap(400, 30 * 60e3),
    authKeys: {},
    blocklist: new Set(),
    presence: new BoundedMap(1000, 10 * 60e3),
    pollCmds: new BoundedMap(300, 24 * 3600e3), // id poll → { label: perintah } untuk ctx.pollMenu
    editSeen: new BoundedMap(1000, 3600e3), // id pesan → teks terakhir yang dieksekusi (anti-ulang saat diedit)
    album: new BoundedMap(500)
  },
  stores: { zapo: null, zapoJadi: null, mediaProcessor: null },
  sessions: {
    pollMappings: {},
    pollVoters: new Map(),
    voicechanger: new Map(),
    swgcDrafts: new Map(),
    swMentionDrafts: new Map(),
    stickerFx: new Map(),
    audioFx: new Map()
  },
  events: new EventEmitter()
};
app.events.setMaxListeners(0);

/** nama global lama -> jalur di `app` */
const LEGACY_GLOBALS = Object.freeze({
  bot: ["config"],
  loader: ["runtime", "loader"],
  cmd: ["runtime", "loader"],
  conn: ["runtime", "conn"],
  zapoClient: ["runtime", "client"],
  mainBotSock: ["runtime", "mainSock"],
  botStartTime: ["runtime", "startTime"],
  _toxicLastActivity: ["runtime", "lastActivity"],
  botJidPool: ["runtime", "jidPool"],
  botEventLocks: ["runtime", "eventLocks"],
  jadiBots: ["jadibot", "bots"],
  reconnectTimers: ["jadibot", "reconnectTimers"],
  jadibotTimers: ["jadibot", "timers"],
  jadibotGroupCache: ["jadibot", "groupCache"],
  msgStore: ["caches", "messages"],
  avatarCache: ["caches", "avatar"],
  AVATAR_CACHE_TTL: ["caches", "avatarTtlMs"],
  lidPhoneCache: ["caches", "lidToPhone"],
  phoneLidCache: ["caches", "phoneToLid"],
  groupCache: ["caches", "group"],
  groupMetadataCache: ["caches", "groupMeta"],
  authKeysStore: ["caches", "authKeys"],
  blocklist: ["caches", "blocklist"],
  _presenceMap: ["caches", "presence"],
  albumStore: ["caches", "album"],
  zapoStore: ["stores", "zapo"],
  zapoJadiStore: ["stores", "zapoJadi"],
  zapoMediaProcessor: ["stores", "mediaProcessor"],
  pollMappings: ["sessions", "pollMappings"],
  _pollVoterHistory: ["sessions", "pollVoters"],
  voicechangerSession: ["sessions", "voicechanger"],
  swgcDrafts: ["sessions", "swgcDrafts"],
  swMentionDrafts: ["sessions", "swMentionDrafts"],
  stickerFxSessions: ["sessions", "stickerFx"],
  audioFxSessions: ["sessions", "audioFx"],
  copyNForward: ["runtime", "copyNForward"],
  _presenceListenerAttached: ["runtime", "presenceListenerAttached"],
  // fallback opsional yang dibaca plugin lama: kini menunjuk ke konfigurasi
  footer: ["config", "footer"],
  api: ["config", "api"],
  owner: ["config", "owner"]
});

function installLegacyGlobals(target = globalThis) {
  for (const [name, p] of Object.entries(LEGACY_GLOBALS)) {
    const parents = p.slice(0, -1),
      leaf = p.at(-1);
    function holder() {
      return parents.reduce((o, k) => o?.[k], app);
    }
    Object.defineProperty(target, name, {
      configurable: true,
      enumerable: false,
      get() {
        return holder()?.[leaf];
      },
      set(v) {
        const h = holder();
        if (h) h[leaf] = v;
      }
    });
  }
}
// `app` juga global: plugin cukup memakai `app` (atau menerimanya dari execute/before({ app })) tanpa impor.
globalThis.app = app;
installLegacyGlobals();
export default app;

export { BoundedMap, app, LEGACY_GLOBALS, installLegacyGlobals };
