import { EventEmitter } from "node:events";
import fs from "node:fs";
import path from "node:path";

import { createSqliteStore } from "@zapo-js/store-sqlite";
import { createNoopLogger, createStore, WaClient } from "zapo-js";

import { app } from "@/core/state.js";

import { attachEvents } from "@/client/wa/events.js";
import { installExtras } from "@/client/wa/extras.js";
import * as messages from "@/client/wa/messages.js";
import { downloadMediaMessage } from "@/client/wa/messages.js";
import { relayRichMessage } from "@/client/wa/rich-relay.js";
import * as send from "@/client/wa/send.js";
import * as jidMod from "@/helper/utils/wa.js";
import { newId } from "@/helper/utils/wa.js";

import { autobind } from "@/helper/autobind.js";
import { sqliteDriver } from "@/db/sqlite.js";
// Fasad "sock" di atas WaClient (zapo-js).

/* ---------------- store ---------------- */
const DOMAINS = [
  "auth",
  "signal",
  "preKey",
  "session",
  "identity",
  "senderKey",
  "appState",
  "privacyToken"
];

/** socket: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
/** config.socket → opsi WaClient; null/kosong dibuang supaya zapo-js memakai bawaannya sendiri. */
function socketOverrides() {
  const c = app.config?.socket ?? {};
  const map = {
    keepAliveMs: "keepAliveIntervalMs",
    deadSocketMs: "deadSocketTimeoutMs",
    iqTimeoutMs: "iqTimeoutMs",
    mediaTimeoutMs: "mediaTimeoutMs",
    ackTimeoutMs: "messageAckTimeoutMs",
    maxAttempts: "messageMaxAttempts",
    retryDelayMs: "messageRetryDelayMs"
  };
  const out = {};
  for (const [k, z] of Object.entries(map)) if (Number.isFinite(c[k]) && c[k] > 0) out[z] = c[k];
  return out;
}

class SocketService {
  constructor() {
    autobind(this, ["mkStore", "unsupported", "mapGroup", "makeWASocket", "deviceOptions"]);
  }

  async mkStore({ file, cacheLayer = true } = {}) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const providers = Object.fromEntries(DOMAINS.map(d => [d, "sqlite"]));
    Object.assign(providers, { messages: "none", threads: "none", contacts: "none" });
    return createStore({
      backends: { sqlite: createSqliteStore({ path: file, driver: sqliteDriver() === "node" ? "node" : "auto" }) },
      providers,
      cacheProviders: { messageSecret: "sqlite" },
      ...(cacheLayer
        ? { cacheLayer: { session: true, identity: true, senderKey: true, privacyToken: true } }
        : {})
    });
  }

  unsupported(name) {
    return async () => {
      throw new Error(`${name} belum didukung oleh zapo-js`);
    };
  }

  mapGroup(m) {
    if (!m) return m;
    const parts = (m.participants ?? []).map(p => ({
      id: p.jid,
      lid: p.lid || (jidMod.isLidUser(p.jid) ? p.jid : undefined),
      phoneNumber: p.phoneNumber || (!jidMod.isLidUser(p.jid) ? p.jid : undefined),
      admin: p.isSuperAdmin ? "superadmin" : p.isAdmin ? "admin" : null,
      username: p.username
    }));
    return {
      id: m.jid,
      notify: undefined,
      addressingMode: m.addressingMode,
      subject: m.subject,
      subjectOwner: m.subjectOwner,
      subjectTime: m.subjectTime,
      size: m.size ?? parts.length,
      creation: m.creation,
      owner: m.owner,
      ownerPn: m.ownerPhoneNumber,
      desc: m.desc,
      descId: m.descId,
      descOwner: m.descOwner,
      descTime: m.descTime,
      restrict: m.restrict,
      announce: m.announce,
      isCommunity: m.isParentGroup,
      isCommunityAnnounce: m.generalSubgroup,
      joinApprovalMode: m.membershipApprovalEnabled,
      memberAddMode: m.memberAddMode === "all_member_add",
      ephemeralDuration: m.ephemeral,
      linkedParent: m.linkedParentJid,
      participants: parts
    };
  }

  /** Identitas perangkat: opsi eksplisit > env > app.config.device > bawaan Chrome/Windows 10. */
  deviceOptions(config = {}) {
    const d = app.config?.device || {};
    // zapo-js bawaan hanya mengenali nama browser ini; selain itu platform jadi UNKNOWN dan pairing bisa ditolak (400)
    const KNOWN = ["chrome", "firefox", "ie", "opera", "safari", "edge", "electron", "desktop", "ipad", "tablet", "ohana", "aloha", "catalina"];
    let browser = config.deviceBrowser || d.browser || "auto";
    let osName = config.deviceOs || d.osName;
    let osVer = config.deviceOsVersion || d.osVersion;
    if (String(browser).toLowerCase() === "auto") {
      // otomatis: urutan browser stock; indeks naik tiap pairing ditolak (400) agar identitas lain dicoba
      const ORDER = ["Chrome", "Edge", "Firefox", "Safari", "Opera", "Desktop"];
      browser = ORDER[(app.runtime?.browserRotate ?? 0) % ORDER.length];
      if (!osName || String(osName).toLowerCase() === "auto") {
        osName = { win32: "Windows", darwin: "macOS", linux: "Linux" }[process.platform] || "Windows";
      }
      if (!osVer || String(osVer).toLowerCase() === "auto") osVer = osName === "Windows" ? "10" : "";
    }
    if (!KNOWN.includes(String(browser).trim().toLowerCase())) {
      console.warn(`[wa] config.device.browser "${browser}" tidak dikenal zapo-js → memakai "Chrome"`);
      browser = "Chrome";
    }
    return {
      deviceBrowser: browser,
      deviceOsDisplayName: osName || "Windows",
      deviceOsVersion: String(osVer || "10"),
      // platform hanya dikirim bila diisi eksplisit; kosong → zapo menurunkannya dari browser
      ...((config.devicePlatform || d.platform) ? { devicePlatform: String(config.devicePlatform || d.platform) } : {})
    };
  }

  /** Membuat client zapo + fasad. Tidak otomatis connect(). */
  async makeWASocket({
    store,
    sessionId = "default",
    logger,
    config = {},
    mediaProcessor
  } = {}) {
    // VoIP (panggilan suara) lewat plugin resmi @zapo-js/voip; dilewati bila paket/peer dependency tidak ada.
    let plugins = [];
    if (config.voip !== false) {
      try {
        const { voipPlugin } = await import("@zapo-js/voip"); // dimuat hanya bila VoIP aktif (config.voip !== false)
        plugins = [voipPlugin({ maxConcurrentCalls: config.voipMaxCalls ?? 5, logLevel: "warn" })];
      } catch (e) {
        (logger || console).warn?.(`[wa] @zapo-js/voip tidak aktif: ${e?.message || e}`);
      }
    }
    const client = new WaClient(
      {
        plugins,
        store,
        sessionId,
        // identitas perangkat tertaut (bisa diubah di config.device)
        ...this.deviceOptions(config),
        // ── Koneksi: hanya nilai yang diisi di config.socket / web yang dikirim; kosong (null) = bawaan zapo-js ──
        ...socketOverrides(),
        markOnlineOnConnect: app.config?.socket?.markOnline === true,
        history: { enabled: false },
        addons: { autoDecrypt: true, persistAllSecrets: true },
        linkPreview: { enabled: false },
        recoverFromClientTooOld: true,
        // zapo TIDAK boleh menghapus store sendiri saat logout otomatis; penghapusan diputuskan eksplisit oleh bot
        logoutStoreClear: {
          auth: false,
          signal: false,
          preKey: false,
          session: false,
          identity: false,
          senderKey: false,
          appState: false,
          retry: false,
          groupMetadata: false,
          deviceList: false,
          messages: false,
          messageSecret: false,
          threads: false,
          contacts: false,
          privacyToken: false
        },
        ...(mediaProcessor
          ? {
              media: {
                processor: mediaProcessor,
                generateThumbnail: true,
                generateWaveform: true,
                normalizeVoiceNote: true
              }
            }
          : {}),
        ...(config.client ?? {}),
        ...(globalThis.__zapoClientOverrides ?? {}) // hook override klien (opsional)
      },
      logger || createNoopLogger()
    );
    const sock = new WaSocket(client, { logger, sessionId, store });
    if (!messages.getClient()) messages.setClient(client);
    globalThis.__zapoOnSocket?.(sock);
    return sock;
  }
}
const socketService = new SocketService();
const mkStore = socketService.mkStore;
const unsupported = socketService.unsupported;
const mapGroup = socketService.mapGroup;
const makeWASocket = socketService.makeWASocket;

/* ---------------- ev ---------------- */
class Ev extends EventEmitter {
  constructor() {
    super();
    this.setMaxListeners(0);
  }
  process(handler) {
    const names = [
      "connection.update",
      "creds.update",
      "messages.upsert",
      "messages.update",
      "messages.reaction",
      "group-participants.update",
      "groups.update",
      "presence.update",
      "call",
      "contacts.update",
      "contacts.upsert"
    ];
    for (const n of names) super.on(n, d => handler({ [n]: d }));
  }
  buffer() {}
  flush() {
    return false;
  }
  isBuffering() {
    return false;
  }
}

/* ---------------- LID mapping ---------------- */
class LidMapping extends EventEmitter {
  constructor(sock) {
    super();
    this.sock = sock;
    this.pn2lid = new Map();
    this.lid2pn = new Map();
  }
  store(pairs) {
    const added = [];
    for (const { lid, pn } of pairs ?? []) {
      if (!lid || !pn) continue;
      const l = jidMod.jidNorm(lid),
        p = jidMod.jidNorm(pn);
      if (this.lid2pn.get(l) === p) continue;
      this.lid2pn.set(l, p);
      this.pn2lid.set(p, l);
      added.push({ lid: l, pn: p });
      const ln = l.split("@")[0],
        pnn = p.split("@")[0];
      app.caches.lidToPhone?.set(ln, pnn);
      app.caches.phoneToLid?.set(pnn, ln);
    }
    if (added.length) {
      this.emit("update", added);
      this.sock.ev.emit("lid-mapping.update", Object.fromEntries(added.map(a => [a.lid, a.pn])));
    }
  }
  async getPNForLID(lid) {
    return this.lid2pn.get(jidMod.jidNorm(lid)) || null;
  }
  async getLIDForPN(pn) {
    const p = jidMod.jidNorm(pn);
    if (this.pn2lid.has(p)) return this.pn2lid.get(p);
    try {
      const [r] = await this.sock.client.profile.getLidsByPhoneNumbers([p.split("@")[0]]);
      if (r?.lidJid) {
        this.store([{ lid: r.lidJid, pn: r.phoneJid || p }]);
        return r.lidJid;
      }
    } catch {}
    return null;
  }
}



class WaSocket {
  constructor(client, { logger, sessionId } = {}) {
    this.client = client;
    this.sessionId = sessionId;
    this.zstore = arguments[1]?.store;
    this.logger = logger || console;
    this.ev = new Ev();
    this.user = undefined;
    this.contacts = {};
    this.chats = {};
    this.store = { contacts: this.contacts, chats: this.chats, groupMetadata: {}, messages: {} };
    this.signalRepository = { lidMapping: new LidMapping(this) };
    this._outbox = new Map();
    this._groupInflight = new Map();
    const self = this;
    this.authState = {
      get creds() {
        const u = self.user;
        return {
          me: u,
          registered: Boolean(u),
          account: u ? {} : undefined,
          myAppStateKeyId: "AAAAAIDq"
        };
      },
      keys: {
        async get() {
          return {};
        },
        async set() {}
      }
    };
    this.ws = {
      get readyState() {
        return client.getState().connected ? 1 : 3;
      },
      on() {},
      off() {},
      once() {},
      close() {
        return client.disconnect().catch(() => {});
      }
    };
    this.waUploadToServer = Object.assign(
      async () => {
        throw new Error("gunakan prepMedia");
      },
      { client }
    );
    this.waUp = this.waUploadToServer;
    client.on("message_send", e => {
      if (!e?.id) return;
      this._outbox.set(e.id, e.message);
      if (this._outbox.size > 500) this._outbox.delete(this._outbox.keys().next().value);
    });
    // ---- akses langsung ke API ASLI zapo-js ----
    // sock.client                -> WaClient   (client.message.send(...), client.on("message", ...), dst.)
    // sock.message / .group / .chat / .profile / .privacy / .business / .newsletter / .status /
    //      .broadcastList / .bot / .presence / .auth / .email / .lowlevel / .voip  -> koordinator zapo
    // sock.conn / sock.zapo / sock.wa   -> alias
    for (const name of [
      "auth",
      "message",
      "presence",
      "chat",
      "group",
      "newsletter",
      "status",
      "broadcastList",
      "privacy",
      "profile",
      "business",
      "bot",
      "email",
      "lowlevel",
      "mobile",
      "voip"
    ]) {
      Object.defineProperty(this, name, {
        get: () => this.client[name],
        enumerable: false,
        configurable: true
      });
    }
    this.conn = this;
    this.zapo = client;
    this.wa = client;
    attachEvents(this);
    this._refreshUser();
    this._installMethods();
  }
  // event zapo asli: sock.on("message", fn) setara client.on("message", fn)
  on(event, fn) {
    this.client.on(event, fn);
    return this;
  }
  once(event, fn) {
    this.client.once(event, fn);
    return this;
  }
  off(event, fn) {
    this.client.off(event, fn);
    return this;
  }

  _takeOutgoing(id) {
    const m = this._outbox.get(id);
    this._outbox.delete(id);
    return m;
  }
  _invalidateGroup() {}
  _refreshUser() {
    const c = this.client.getCredentials?.();
    if (!c?.meJid) return;
    this.user = Object.assign(this.user ?? {}, {
      id: c.meJid,
      lid: c.meLid,
      name: c.pushName || c.meDisplayName || this.user?.name,
      jid: jidMod.jidNorm(c.meJid)
    });
  }
  async connect() {
    await this.client.connect();
    this._refreshUser();
  }
  end() {
    return this.client.disconnect().catch(() => {});
  }
  // logout permanen yang DIMINTA user: unlink perangkat lalu hapus data sesi ini dari store
  async logout() {
    await this.client.logout();
    await this.zstore
      ?.session(this.sessionId)
      ?.destroy?.()
      .catch?.(() => {});
  }
  generateMessageTag() {
    return newId(this.user?.id);
  }

  _installMethods() {
    const c = this.client,
      S = this;
    const def = (name, fn) => {
      this[name] = fn;
    };

    /* -------- pengiriman -------- */
    def("sendMessage", (jid, content, options) => send.sendMessage(S, jid, content, options ?? {}));
    def("relayMessage", (jid, message, opts) => send.relayMessage(S, jid, message, opts ?? {}));
    def("relayRichMessage", (jid, fullMsg, options) =>
      relayRichMessage(S, jid, fullMsg, options ?? {})
    );
    def("album", (jid, items, o) => send.sendAlbum(S, jid, items, o ?? {}));
    def("sendAlbumMessage", (jid, items, o) => send.sendAlbum(S, jid, items, o ?? {}));
    def("sendStatusMentions", (content, jids = []) =>
      send.sendMessage(S, "status@broadcast", content, { statusJidList: jids })
    );
    def("sendGroupStatusMessage", (jid, content, o) =>
      send.sendMessage(S, jid, { groupStatus: content }, o ?? {})
    );
    def("sendPresenceUpdate", async (type, jid) => {
      if (type === "available" || type === "unavailable") return c.presence.send(type);
      if (!jid) return;
      return c.presence.sendChatstate(send.normTarget(jid), {
        state: type === "paused" ? "paused" : type === "recording" ? "recording" : "composing"
      });
    });
    def("presenceSubscribe", jid => c.presence.subscribe(send.normTarget(jid)));
    def("readMessages", async keys => {
      const groups = new Map();
      for (const k of keys ?? []) {
        if (!k?.id || !k.remoteJid) continue;
        const g = `${k.remoteJid}|${k.participant ?? ""}`;
        if (!groups.has(g))
          groups.set(g, { jid: k.remoteJid, participant: k.participant, ids: [] });
        groups.get(g).ids.push(k.id);
      }
      for (const g of groups.values())
        await c.message.sendReceipt(g.jid, g.ids, {
          type: "read",
          ...(g.participant ? { participant: g.participant } : {})
        });
    });
    def("sendReceipt", (jid, participant, ids, type) =>
      c.message.sendReceipt(jid, ids, {
        type: type || "read",
        ...(participant ? { participant } : {})
      })
    );
    def("downloadMediaMessage", m => downloadMediaMessage(m));

    /* -------- grup -------- */
    async function gm(jid) {
      return mapGroup(await c.group.queryGroupMetadata(jid));
    }
    def("groupMetadata", async jid => {
      if (S._groupInflight.has(jid)) return S._groupInflight.get(jid);
      const p = gm(jid)
        .then(meta => {
          S.store.groupMetadata[jid] = meta;
          for (const p of meta.participants)
            if (p.lid && p.phoneNumber)
              S.signalRepository.lidMapping.store([{ lid: p.lid, pn: p.phoneNumber }]);
          return meta;
        })
        .finally(() => setTimeout(() => S._groupInflight.delete(jid), 800));
      S._groupInflight.set(jid, p);
      return p;
    });
    def("cachedGroupMetadata", async jid => S.store.groupMetadata[jid]);
    def("groupFetchAllParticipating", async () => {
      const list = await c.group.queryAllGroups();
      const out = {};
      for (const m of list) {
        const x = mapGroup(m);
        out[x.id] = x;
        S.store.groupMetadata[x.id] = x;
      }
      return out;
    });
    def("groupCreate", async (subject, participants) =>
      mapGroup(await c.group.createGroup(subject, participants))
    );
    def("groupLeave", jid => c.group.leaveGroup([jid]));
    def("groupUpdateSubject", (jid, s) => c.group.setSubject(jid, s));
    def("groupUpdateDescription", (jid, d) => c.group.setDescription(jid, d ?? null));
    def("groupParticipantsUpdate", async (jid, participants, action) => {
      const fn = {
        add: "addParticipants",
        remove: "removeParticipants",
        promote: "promoteParticipants",
        demote: "demoteParticipants"
      }[action];
      if (!fn) throw new Error(`aksi tidak dikenal: ${action}`);
      const r = await c.group[fn](jid, participants);
      return (r ?? []).map(x => ({
        status: x.status === "ok" ? "200" : String(x.code ?? "400"),
        jid: x.jid,
        content: x.raw
      }));
    });
    def("groupSettingUpdate", async (jid, setting) => {
      const map = {
        announcement: ["announcement", true],
        not_announcement: ["announcement", false],
        locked: ["restrict", true],
        unlocked: ["restrict", false]
      };
      const m = map[setting];
      if (!m) throw new Error(`setting tidak dikenal: ${setting}`);
      return c.group.setSetting(jid, m[0], m[1]);
    });
    def("groupToggleEphemeral", (jid, exp) =>
      exp ? c.group.setEphemeralDuration(jid, exp) : c.group.setSetting(jid, "ephemeral", false)
    );
    def("groupMemberAddMode", (jid, mode) => c.group.setMemberAddMode(jid, mode));
    def("groupJoinApprovalMode", (jid, mode) =>
      c.group.setSetting(jid, "membership_approval_mode", mode === "on")
    );
    def("groupInviteCode", jid => c.group.queryInviteCode(jid));
    def("groupRevokeInvite", async jid => (await c.group.revokeInvite(jid)).code);
    def("groupAcceptInvite", async code => (await c.group.joinGroupViaInvite(code)).jid);
    def("groupGetInviteInfo", async code => {
      const i = await c.group.queryGroupInviteInfo(code);
      return {
        id: i.jid,
        subject: i.subject,
        desc: i.desc,
        size: i.size,
        owner: i.owner,
        creation: i.creation,
        participants: i.participants
      };
    });
    def("groupRequestParticipantsList", async jid =>
      (await c.group.queryMembershipApprovalRequests(jid)).map(r => ({
        jid: r.jid,
        phone_number: r.requestorPhone,
        request_method: r.requestMethod,
        request_time: String(r.requestTime)
      }))
    );
    def("shareGroupHistory", (jid, input) => c.message.shareGroupHistory(jid, input));
    def("groupRequestParticipantsUpdate", async (jid, participants, action) => {
      await (action === "approve"
        ? c.group.approveMembershipRequests(jid, participants)
        : c.group.rejectMembershipRequests(jid, participants));
      return participants.map(p => ({ status: "200", jid: p }));
    });
    // komunitas
    def("communityMetadata", gm);
    def("communityCreate", async (subject, body) =>
      mapGroup(await c.group.createCommunity(subject, { description: body }))
    );
    def("communityLinkGroup", (g, parent) => c.group.linkSubGroups(parent, [g]));
    def("communityUnlinkGroup", (g, parent) => c.group.unlinkSubGroups(parent, [g]));
    def("communityFetchLinkedGroups", jid => c.group.fetchSubGroups(jid));
    def("communityInviteCode", jid => c.group.queryInviteCode(jid));
    def("communityRevokeInvite", S.groupRevokeInvite);
    def("communityLeave", jid => c.group.leaveGroup([jid]));
    // fungsi zapo-js lain yang belum punya padanan baileys (status, privasi, profil, bisnis, email, bot, siaran, low-level)
    installExtras(def, c, async media => {
      const r = await messages.mediaSrc(media);
      try {
        return typeof r.media === "string" ? fs.readFileSync(r.media) : r.media;
      } finally {
        r.cleanup();
      }
    });
    // alias fork "ai*"
    for (const [a, b] of [
      ["aiGroupMetadata", "groupMetadata"],
      ["aiGroupCreate", "groupCreate"],
      ["aiGroupLeave", "groupLeave"],
      ["aiGroupUpdateSubject", "groupUpdateSubject"],
      ["aiGroupParticipantsUpdate", "groupParticipantsUpdate"],
      ["aiGroupSettingUpdate", "groupSettingUpdate"],
      ["aiGroupToggleEphemeral", "groupToggleEphemeral"],
      ["aiGroupInviteCode", "groupInviteCode"],
      ["aiGroupRevokeInvite", "groupRevokeInvite"],
      ["aiGroupAcceptInvite", "groupAcceptInvite"]
    ]) {
      def(a, (...x) => S[b](...x));
    }
    def("aiGroupAddBot", (jid, bots) => S.groupParticipantsUpdate(jid, [bots].flat(), "add"));

    /* -------- profil / privasi -------- */
    def("profilePictureUrl", async (jid, type = "preview") => {
      const r = await c.profile.getProfilePicture(jid, type === "image" ? "image" : "preview");
      return r?.url;
    });
    def("updateProfilePicture", async (jid, content) => {
      const r = await messages.mediaSrc(content);
      try {
        const bytes = typeof r.media === "string" ? fs.readFileSync(r.media) : r.media;
        // zapo-js mendukung foto grup lewat targetJid; tanpa targetJid = foto profil akun sendiri
        await c.profile.setProfilePicture(bytes, jidMod.isJidGroup(jid) ? jid : undefined);
      } finally {
        r.cleanup();
      }
    });
    def("removeProfilePicture", jid =>
      c.profile.deleteProfilePicture(jidMod.isJidGroup(jid) ? jid : undefined)
    );
    def("updateProfileStatus", s => c.profile.setStatus(s));
    def("updateProfileName", n => c.profile.setPushName(n));
    def("fetchStatus", async jid => {
      const r = await c.profile.getStatus(jid);
      return [{ id: jid, status: { status: r?.status ?? "", setAt: new Date(0) } }];
    });
    def("updateTextStatus", (text, emoji) => c.profile.setTextStatus({ text, emoji }));
    def("updateBlockStatus", (jid, action) =>
      action === "block" ? c.privacy.blockUser(jid) : c.privacy.unblockUser(jid)
    );
    def("fetchBlocklist", async () => (await c.privacy.getBlocklist()).jids);
    def("fetchPrivacySettings", async () => {
      const s = await c.privacy.getPrivacySettings();
      return {
        ...s,
        last: s.lastSeen,
        profile: s.profilePicture,
        status: s.about,
        readreceipts: s.readReceipts,
        groupadd: s.groupAdd,
        calladd: s.callAdd
      };
    });
    function priv(name, key) {
      return def(name, v => c.privacy.setPrivacySetting(key, v));
    }
    priv("updateLastSeenPrivacy", "lastSeen");
    priv("updateOnlinePrivacy", "online");
    priv("updateProfilePicturePrivacy", "profilePicture");
    priv("updateStatusPrivacy", "about");
    priv("updateReadReceiptsPrivacy", "readReceipts");
    priv("updateGroupsAddPrivacy", "groupAdd");
    def("updateDefaultDisappearingMode", d => c.profile.setDisappearingMode(d));
    def("getBusinessProfile", async jid => {
      const [p] = await c.business.getBusinessProfile([jid]);
      if (!p) return null;
      return {
        wid: p.jid,
        description: p.description,
        email: p.email,
        website: (p.websites ?? []).map(w => w.url),
        category: p.categories?.[0]?.name,
        address: p.address,
        business_hours: p.businessHours
      };
    });
    def("onWhatsApp", async (...jids) => {
      const nums = jids
        .flat()
        .filter(j => !jidMod.isLidUser(j))
        .map(j => String(j).split("@")[0].replaceAll(/\D/g, ""))
        .filter(Boolean);
      if (!nums.length) return [];
      const r = await c.profile.getLidsByPhoneNumbers(nums);
      for (const x of r)
        if (x.lidJid && x.phoneJid)
          S.signalRepository.lidMapping.store([{ lid: x.lidJid, pn: x.phoneJid }]);
      return r.map(x => ({ jid: x.phoneJid || x.queriedJid, exists: x.exists, lid: x.lidJid }));
    });
    def("checkStatusWA", S.onWhatsApp);
    // username
    def("getMyUsername", () => c.profile.getOwnUsername());
    def("setUsername", async u => c.profile.setUsername({ username: u }));
    def("deleteUsername", () => c.profile.deleteUsername());
    def("checkUsername", u => c.profile.checkUsernameAvailability(u));
    def("checkUsernameMulti", async us =>
      Promise.all(
        [us].flat().map(async u => ({
          username: u,
          available: await c.profile.checkUsernameAvailability(u)
        }))
      )
    );
    def("checkAndSetUsername", async u => {
      const ok = await c.profile.checkUsernameAvailability(u);
      if (!ok) return false;
      return c.profile.setUsername({ username: u });
    });
    def("findUserByUsername", u => c.profile.resolveUsername({ username: u }));
    def("setUsernamePin", k => c.profile.setUsernameKey(k));
    def("getUsernameRecommendations", async () => []);

    /* -------- chat (app-state) -------- */
    def("chatModify", async (mod, jid) => {
      const ch = c.chat;
      if ("archive" in mod) return ch.setChatArchive(jid, !!mod.archive);
      if ("pin" in mod) return ch.setChatPin(jid, !!mod.pin);
      if ("mute" in mod)
        return mod.mute
          ? ch.setChatMute(jid, true, Date.now() + Number(mod.mute))
          : ch.setChatMute(jid, false);
      if ("markRead" in mod) return ch.setChatRead(jid, !!mod.markRead);
      if ("lock" in mod) return ch.setChatLock(jid, !!mod.lock);
      if ("clear" in mod) return ch.clearChat(jid, { deleteStarred: false, deleteMedia: false });
      if ("delete" in mod) return ch.deleteChat(jid, { deleteMedia: false });
      if (mod.star) {
        for (const m of mod.star.messages)
          await ch.setMessageStar(
            { chatJid: jid, id: m.id, fromMe: !!m.fromMe, participantJid: m.participant },
            !!mod.star.star
          );
        return;
      }
      if (mod.deleteForMe) {
        const k = mod.deleteForMe.key;
        return ch.deleteMessageForMe(
          { chatJid: jid, id: k.id, fromMe: !!k.fromMe, participantJid: k.participant },
          { deleteMedia: !!mod.deleteForMe.deleteMedia }
        );
      }
      throw new Error("chatModify: modifikasi tidak dikenal");
    });
    def("resyncAppState", async () => {
      try {
        await c.chat.sync?.();
      } catch {}
    });

    /* -------- newsletter -------- */
    const nl = c.newsletter;
    // fungsi yang sudah tersedia di zapo-js 1.14 (coordinator newsletter) — sebelumnya "belum didukung"
    def("newsletterReports", () => nl.fetchReports());
    def("newsletterPendingAdminInvites", j => nl.fetchPendingInvites(j));
    def("newsletterEnforcements", j => nl.fetchEnforcements(j));
    def("newsletterAcceptAdminInvite", j => nl.acceptAdminInvite(j));
    def("newsletterRevokeAdminInvite", (j, userJid) => nl.revokeAdminInvite({ newsletterJid: j, userJid }));
    def("newsletterDirectorySearch", options => nl.searchDirectory(typeof options === "string" ? { query: options } : options));
    def("newsletterSendPollVote", (j, parentMessageServerId, votes) =>
      nl.votePoll({ newsletterJid: j, parentMessageServerId, votes: (votes ?? []).map(v => (typeof v === "string" ? Buffer.from(v, "hex") : v)) })
    );
    def("newsletterMetadata", async (type, key) =>
      type === "invite" ? nl.fetchByInvite(key) : nl.fetch(key)
    );
    def("newsletterFollow", j => nl.follow(j));
    def("newsletterUnfollow", j => nl.unfollow(j));
    def("newsletterMute", j => nl.mute({ newsletterJid: j, mute: true }));
    def("newsletterUnmute", j => nl.mute({ newsletterJid: j, mute: false }));
    def("newsletterCreate", (name, description) => nl.create({ name, description }));
    def("newsletterUpdate", (j, u) => nl.update(j, u));
    def("newsletterDelete", j => nl.delete(j));
    def("newsletterUpdateName", (j, name) => nl.update(j, { name }));
    def("newsletterUpdateDescription", (j, description) => nl.update(j, { description }));
    def("newsletterUpdatePicture", async (j, content) => {
      const r = await messages.mediaSrc(content);
      try {
        return await nl.update(j, {
          picture: typeof r.media === "string" ? fs.readFileSync(r.media) : r.media
        });
      } finally {
        r.cleanup();
      }
    });
    def("newsletterReactMessage", (j, serverId, code) =>
      nl.react({ newsletterJid: j, parentMessageServerId: serverId, reactionCode: code })
    );
    def("newsletterFetchMessages", (j, count, since, after) =>
      nl.fetchMessages({ newsletterJid: j, count, since, after })
    );
    def("newsletterDemote", (j, u) => nl.demoteAdmin({ newsletterJid: j, userJid: u }));
    def("newsletterChangeOwner", (j, u) => nl.changeOwner({ newsletterJid: j, newOwnerJid: u }));
    def("newsletterCreateAdminInvite", (j, u) =>
      nl.createAdminInvite({ newsletterJid: j, userJid: u })
    );
    def("newsletterPollVoters", (j, id, hash) =>
      nl.fetchPollVoters({ newsletterJid: j, messageServerId: id, voteHash: hash })
    );
    def("newsletterReactionSenders", (j, id) =>
      nl.fetchMessageReactionSenders({ newsletterJid: j, messageServerId: id })
    );
    def("subscribeNewsletterUpdates", j => nl.subscribeLiveUpdates(j));
    for (const n of [
      "newsletterSendStatus",
      "newsletterRevokeStatus",
      "newsletterReactStatus",
      "newsletterFetchStatus",
      "newsletterCanPostStatus",
      "newsletterBulkReactions",
      "newsletterUpdateReactions",
      "newsletterUpdateUserSetting",
      "newsletterUnpinMessages",
      "newsletterPinMessages",
      "newsletterRemovePicture",
      "newsletterQuestionResponses",
      "newsletterLabelPaidPartnership",
      "newsletterLabelAiContent",
      "newsletterAppealReport",
      "reportSpam",
      "reportContact",
      "createCallLink",
      "sendImagePoll",
      "sendCodeBlock",
      "stickerPackMessage"
    ]) {
      if (!this[n]) def(n, unsupported(n));
    }

    /* -------- low level / call -------- */
    def("sendNode", node => c.lowlevel.sendNode(node));
    def("query", node => c.lowlevel.query(node));
    def("requestPairingCode", async (number, customCode) => {
      // kode kustom (8 karakter A-Z/0-9, mis. "LAVENDER") dari config.pairing.customCode; server memvalidasi & boleh menggantinya
      const raw = customCode ?? app.config?.pairing?.customCode;
      const custom = String(raw || "").toUpperCase().replaceAll(/[^A-Z0-9]/g, "");
      const wanted = custom.length === 8 ? custom : undefined;
      if (raw && !wanted) console.warn(`[wa] pairing.customCode "${raw}" harus 8 karakter huruf/angka → memakai kode acak`);
      const code = await c.auth.requestPairingCode(String(number).replaceAll(/\D/g, ""), true, wanted);
      if (wanted && code !== wanted) console.warn(`[wa] server memberi kode ${code}, bukan ${wanted} (kode kustom ditolak server)`);
      return code;
    });
    def("rejectCall", async (callId, callFrom) => {
      try {
        if (c.voip?.getCall?.(callId)) return await c.voip.rejectCall(callId);
        // cadangan: stanza <call><reject/> minimal (tanpa atribut from — zapo mengisinya), error ditelan agar stream tidak terganggu
        return await c.lowlevel.sendNode({
          tag: "call",
          attrs: { to: callFrom },
          content: [
            {
              tag: "reject",
              attrs: { "call-id": callId, "call-creator": callFrom, count: "0" },
              content: undefined
            }
          ]
        });
      } catch (e) {
        console.warn(`[wa] rejectCall gagal: ${e?.message || e}`);
      }
    });
    def("buildRaw", (content, options) => send.buildRaw(S, content, options ?? {}));
  }
}


export { mkStore, mapGroup, WaSocket, makeWASocket };

export { socketService };
