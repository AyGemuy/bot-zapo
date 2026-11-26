// Sumber kebenaran tunggal untuk state aplikasi (pengganti sebaran `global.*`).
//
//   import { app } from "./core/state.js";
//   app.config            konfigurasi bot            (dulu global.bot)
//   app.db                database in-memory         (dulu global.db)
//   app.runtime.*         socket utama, loader, pool JID, lock event, status koneksi/pairing
//   app.jadibot.*         sub-bot: instance, timer reconnect, cache grup, status pairing web
//   app.caches.*          cache pesan/avatar/LID<->PN/grup/blocklist/presence
//   app.stores.*          store zapo (utama & jadibot) dan media processor
//   app.sessions.*        state sesi fitur (poll mapping, dst.)
//
// Plugin lama tetap memakai `global.db`, `global.bot`, dst. — nama-nama itu kini ALIAS (getter/setter) ke `app`,
// jadi tidak ada dua sumber kebenaran. Plugin baru sebaiknya memakai `app` langsung.
import { EventEmitter } from "events";

export const app = {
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
    pairing: { registered: null, mode: null, qr: null, qrAt: 0, required: false, code: null, codeAt: 0 },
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
    messages: new Map(),
    avatar: new Map(),
    avatarTtlMs: 30 * 60 * 1000,
    lidToPhone: new Map(),
    phoneToLid: new Map(),
    group: new Map(),
    groupMeta: undefined,
    authKeys: {},
    blocklist: undefined,
    presence: new Map(),
    album: undefined
  },
  stores: { zapo: null, zapoJadi: null, mediaProcessor: null },
  sessions: { pollMappings: {}, pollVoters: undefined, voicechanger: undefined, swgcDrafts: undefined, swMentionDrafts: undefined, stickerFx: undefined, audioFx: undefined },
  events: new EventEmitter()
};
app.events.setMaxListeners(0);

/** nama global lama -> jalur di `app` */
export const LEGACY_GLOBALS = Object.freeze({
  bot: ["config"], db: ["db"],
  loader: ["runtime", "loader"], cmd: ["runtime", "loader"],
  conn: ["runtime", "conn"], zapoClient: ["runtime", "client"], mainBotSock: ["runtime", "mainSock"],
  botStartTime: ["runtime", "startTime"], _toxicLastActivity: ["runtime", "lastActivity"],
  botJidPool: ["runtime", "jidPool"], botEventLocks: ["runtime", "eventLocks"],
  jadiBots: ["jadibot", "bots"], reconnectTimers: ["jadibot", "reconnectTimers"], jadibotTimers: ["jadibot", "timers"],
  jadibotGroupCache: ["jadibot", "groupCache"],
  msgStore: ["caches", "messages"], avatarCache: ["caches", "avatar"], AVATAR_CACHE_TTL: ["caches", "avatarTtlMs"],
  lidPhoneCache: ["caches", "lidToPhone"], phoneLidCache: ["caches", "phoneToLid"], groupCache: ["caches", "group"],
  groupMetadataCache: ["caches", "groupMeta"], authKeysStore: ["caches", "authKeys"], blocklist: ["caches", "blocklist"],
  _presenceMap: ["caches", "presence"], albumStore: ["caches", "album"],
  zapoStore: ["stores", "zapo"], zapoJadiStore: ["stores", "zapoJadi"], zapoMediaProcessor: ["stores", "mediaProcessor"],
  pollMappings: ["sessions", "pollMappings"], _pollVoterHistory: ["sessions", "pollVoters"],
  voicechangerSession: ["sessions", "voicechanger"], swgcDrafts: ["sessions", "swgcDrafts"], swMentionDrafts: ["sessions", "swMentionDrafts"],
  stickerFxSessions: ["sessions", "stickerFx"], audioFxSessions: ["sessions", "audioFx"],
  copyNForward: ["runtime", "copyNForward"], _presenceListenerAttached: ["runtime", "presenceListenerAttached"],
  // fallback opsional yang dibaca plugin lama: kini menunjuk ke konfigurasi
  footer: ["config", "footer"], api: ["config", "api"], owner: ["config", "owner"]
});

export function installLegacyGlobals(target = globalThis) {
  for (const [name, p] of Object.entries(LEGACY_GLOBALS)) {
    const parents = p.slice(0, -1), leaf = p[p.length - 1];
    const holder = () => parents.reduce((o, k) => o?.[k], app);
    Object.defineProperty(target, name, {
      configurable: true, enumerable: false,
      get: () => holder()?.[leaf],
      set: v => { const h = holder(); if (h) h[leaf] = v; }
    });
  }
}
installLegacyGlobals();
export default app;
