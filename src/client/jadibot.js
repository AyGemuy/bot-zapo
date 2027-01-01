import fs from "node:fs";
import path from "node:path";

import chalk from "chalk";
import QRCode from "qrcode";
import { createNoopLogger } from "zapo-js";

import * as wa from "@/client/wa/index.js";
import { onMsg } from "@/core/handler.js";
import { app } from "@/core/state.js";
import { saveDB } from "@/helper/utils/util.js";

import * as serialize from "@/client/serialize.js";
import { DATA, SESSION_JADIBOT } from "@/core/paths.js";

const JADIBOT_DIR = SESSION_JADIBOT;
const REGISTRY_FILE = path.join(JADIBOT_DIR, "registry.json");
function readRegistry() {
  try {
    return JSON.parse(fs.readFileSync(REGISTRY_FILE, "utf-8")) || {};
  } catch {
    return {};
  }
}
function setRegistered(num, on, extra = {}) {
  try {
    fs.mkdirSync(JADIBOT_DIR, { recursive: true });
    const r = readRegistry();
    if (on)
      r[num] = { ...(r[num] || {}), registeredAt: r[num]?.registeredAt || Date.now(), ...extra };
    else delete r[num];
    fs.writeFileSync(REGISTRY_FILE, JSON.stringify(r, null, 2));
  } catch {}
}

/** Tandai sub-bot dijeda: sesinya tetap disimpan, tapi tidak dipulihkan saat bot utama mulai. */
function setPaused(num, on) {
  const n = String(num).replaceAll(/\D/g, "");
  try {
    fs.mkdirSync(JADIBOT_DIR, { recursive: true });
    const r = readRegistry();
    if (!r[n]) r[n] = { registeredAt: Date.now() };
    r[n].paused = Boolean(on);
    if (on) r[n].pausedAt = Date.now();
    else delete r[n].pausedAt;
    fs.writeFileSync(REGISTRY_FILE, JSON.stringify(r, null, 2));
  } catch {}
  return Boolean(on);
}

/** Apakah sub-bot sedang dijeda (tidak ikut dipulihkan otomatis). */
function isPaused(number) {
  const n = String(number).replaceAll(/\D/g, "");
  return Boolean(readRegistry()[n]?.paused);
}

/** Label tampilan sub-bot (mis. "bot jualan"); kosong = hapus label. */
function setBotLabel(number, label = "") {
  const n = String(number).replaceAll(/\D/g, "");
  try {
    fs.mkdirSync(JADIBOT_DIR, { recursive: true });
    const r = readRegistry();
    if (!r[n]) r[n] = { registeredAt: Date.now() };
    if (label) r[n].label = String(label).slice(0, 40);
    else delete r[n].label;
    fs.writeFileSync(REGISTRY_FILE, JSON.stringify(r, null, 2));
  } catch {}
  return label || "";
}

/* ── log ringkas per sub-bot (dipakai .jadibot log & dashboard) ── */
const LOG_LIMIT = 40;
app.jadibot.logs ||= new Map();
function botLog(number, event, detail = "") {
  const n = String(number).replaceAll(/\D/g, "");
  const arr = app.jadibot.logs.get(n) || [];
  arr.push({
    at: Date.now(),
    event: String(event).slice(0, 40),
    detail: String(detail ?? "").slice(0, 200)
  });
  while (arr.length > LOG_LIMIT) arr.shift();
  app.jadibot.logs.set(n, arr);
  return arr;
}
function botLogs(number) {
  return [...(app.jadibot.logs.get(String(number).replaceAll(/\D/g, "")) || [])];
}
// Jadibot memakai file SQLite TERPISAH dari sesi utama, sehingga logout/penghapusan sesi utama tidak menyentuh sub-bot.
async function getSharedStore() {
  app.stores.zapoJadi ||= await wa.mkStore({
    file: path.join(JADIBOT_DIR, "jadibots.sqlite")
  });
  return app.stores.zapoJadi;
}
const MAX_ATTEMPTS = 3;
app.jadibot.bots ||= new Map();
app.runtime.jidPool ||= new Set();
app.runtime.eventLocks ||= new Set();
app.jadibot.reconnectTimers ||= new Map();
app.caches.messages ||= new Map();
app.caches.lidToPhone ||= new Map();
app.caches.phoneToLid ||= new Map();
app.jadibot.groupCache ||= new Map();
const JADIBOT_CACHE_FILE = path.join(DATA, "jadibot-group-cache.json");
const JADIBOT_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1e3;

function loadGroups() {
  try {
    if (!fs.existsSync(JADIBOT_CACHE_FILE)) return;
    const arr = JSON.parse(fs.readFileSync(JADIBOT_CACHE_FILE, "utf-8"));
    if (!Array.isArray(arr)) return;
    const now = Date.now();
    let loaded = 0;
    for (const item of arr) {
      if (!item?.jid || item.jid.startsWith("__grp_sync__")) continue;
      if (!item.data) continue;
      if (now - (item.time ?? 0) >= JADIBOT_CACHE_TTL_MS) continue;
      app.jadibot.groupCache.set(item.jid, {
        data: item.data,
        time: item.time || now
      });
      loaded++;
    }
    if (loaded > 0) {
      console.log(
        chalk.gray(`[ JADIBOT CACHE ] `) +
          chalk.cyan(`Pre-loaded ${loaded} grup sub-bot dari disk.`)
      );
    }
  } catch {}
}
let _jadibotCacheSaveTimer = null;

function queueFlush() {
  if (_jadibotCacheSaveTimer) return;
  _jadibotCacheSaveTimer = setTimeout(() => {
    _jadibotCacheSaveTimer = null;
    flushGroups();
  }, 2e3);
}
function flushGroups() {
  try {
    const dir = path.dirname(JADIBOT_CACHE_FILE);
    if (!fs.existsSync(dir))
      fs.mkdirSync(dir, {
        recursive: true
      });
    const arr = [];
    for (const [jid, entry] of app.jadibot.groupCache.entries()) {
      if (jid.startsWith("__grp_sync__")) continue;
      arr.push({
        jid,
        data: entry.data,
        time: entry.time
      });
    }
    fs.writeFileSync(JADIBOT_CACHE_FILE, JSON.stringify(arr));
  } catch {}
}
app.db ||= {};
app.db.jadibot ||= {};

function jbDir() {
  try {
    if (!fs.existsSync(JADIBOT_DIR)) {
      fs.mkdirSync(JADIBOT_DIR, {
        recursive: true
      });
    }
  } catch {}
}
function cleanSession() {}

function acquireLock(key, ttlMs = 5e3) {
  if (!key) return false;
  if (app.runtime.eventLocks.has(key)) return false;
  app.runtime.eventLocks.add(key);
  setTimeout(() => app.runtime.eventLocks.delete(key), ttlMs);
  return true;
}

function poolAdd(jid) {
  if (!jid) return;
  const clean = serialize.decodeJid(jid);
  app.runtime.jidPool.add(clean);
  const num = serialize.extractNum(clean);
  if (num) app.runtime.jidPool.add(`${num}@s.whatsapp.net`);
}

function poolDel(jid) {
  if (!jid) return;
  const clean = serialize.decodeJid(jid);
  app.runtime.jidPool.delete(clean);
  const num = serialize.extractNum(clean);
  if (num) app.runtime.jidPool.delete(`${num}@s.whatsapp.net`);
}
loadGroups();
function sessionReady(number) {
  const cleanNum = String(number).replaceAll(/\D/g, "");
  return Boolean(readRegistry()[cleanNum]);
}

function closeSock(instance) {
  if (instance) {
    instance.stopped = true;
    clearTimeout(instance.pairRefresh);
  }
  if (!instance || !instance.sock) return;
  try {
    if (instance.sock.user?.jid) poolDel(instance.sock.user.jid);
    if (instance.sock.user?.lid) poolDel(instance.sock.user.lid);
    instance.sock.ev.removeAllListeners();
    instance.sock.client?.disconnect?.().catch(() => {});
  } catch {}
}
async function startJadiBot(parentSock, senderJid, options = {}) {
  jbDir();
  const cleanNum = serialize.extractNum(senderJid);
  const targetPhoneJid = `${cleanNum}@s.whatsapp.net`;
  const sessionPath = path.join(JADIBOT_DIR, cleanNum);
  const mode = (options.mode || "pair").toLowerCase();
  // batas jumlah sub-bot (config.jadibot.max; 0 = tanpa batas). Sub-bot yang sudah ada tidak dihitung ulang.
  const maxBots = Number(app.config?.jadibot?.max) || 0;
  if (maxBots > 0 && !app.jadibot.bots.has(cleanNum) && !app.jadibot.starting?.has(cleanNum)) {
    const used = new Set([
      ...Object.keys(app.db?.jadibot ?? {}),
      ...Object.keys(readRegistry()),
      ...app.jadibot.bots.keys()
    ]);
    if (used.size >= maxBots) {
      botLog(cleanNum, "start", `ditolak: batas ${maxBots} sub-bot`);
      throw new Error(`Batas ${maxBots} sub-bot sudah tercapai. Hapus atau jeda salah satu dulu.`);
    }
  }
  cleanSession(sessionPath);
  if (app.jadibot.reconnectTimers.has(cleanNum)) {
    clearTimeout(app.jadibot.reconnectTimers.get(cleanNum));
    app.jadibot.reconnectTimers.delete(cleanNum);
  }
  if (parentSock?.user?.jid) {
    poolAdd(parentSock.user.jid);
  }
  if (app.jadibot.bots.has(cleanNum)) {
    closeSock(app.jadibot.bots.get(cleanNum));
    app.jadibot.bots.delete(cleanNum);
  }
  app.runtime.mainSock = parentSock || app.runtime.mainSock;
  const actualParentSock = parentSock || app.runtime.mainSock;
  const store = await getSharedStore();
  const sessionId = `jadibot_${cleanNum}`;
  const sock = await wa.makeWASocket({
    store,
    sessionId,
    logger: createNoopLogger(),
    mediaProcessor: app.stores.mediaProcessor,
    config: {}
  });
  const savedCreds = await store
    .session(sessionId)
    .auth.load()
    .catch(() => null);
  const _origChatModify = sock.chatModify?.bind(sock);
  if (_origChatModify) {
    sock.chatModify = async function (mod, jid) {
      try {
        return await _origChatModify(mod, jid);
      } catch (err) {
        if (String(err?.message ?? "").includes("myAppStateKey")) {
          if (sock.authState?.creds && !sock.authState.creds.myAppStateKeyId) {
            sock.authState.creds.myAppStateKeyId = "AAAAAIDq";
          }
          if (typeof sock.resyncAppState === "function") {
            await sock.resyncAppState(["critical_unblock_low"], true).catch(() => {});
          }
        }
        throw err;
      }
    };
  }
  if (sock.signalRepository?.lidMapping?.on) {
    sock.signalRepository.lidMapping.on("update", updates => {
      for (const update of updates) {
        if (update.lid && update.pn) {
          const lidNum = update.lid.split("@")[0].split(":")[0];
          const phoneNum = update.pn.split("@")[0].split(":")[0].replaceAll(/[^\d]/g, "");
          app.caches.lidToPhone.set(lidNum, phoneNum);
          app.caches.phoneToLid.set(phoneNum, lidNum);
        }
      }
    });
  }
  sock.ev.on("lid-mapping.update", map => {
    for (const [lid, phoneNumber] of Object.entries(map ?? {})) {
      const lidClean = lid.split("@")[0].split(":")[0];
      const phoneClean = String(phoneNumber).split("@")[0].split(":")[0].replaceAll(/[^\d]/g, "");
      app.caches.lidToPhone.set(lidClean, phoneClean);
      app.caches.phoneToLid.set(phoneClean, lidClean);
    }
  });
  function enrichUser() {
    if (!sock.user && sock.authState?.creds?.me)
      sock.user = {
        ...sock.authState.creds.me
      };
    if (sock.user) {
      const rawId = sock.user.id ?? "";
      const cleanJid = serialize.decodeJid(rawId);
      const userNum = serialize.extractNum(cleanJid);
      const cleanLid = sock.user.lid ? serialize.decodeJid(sock.user.lid) : null;
      sock.user.id = rawId;
      sock.user.jid = cleanJid;
      sock.user.phoneJid = cleanJid;
      sock.user.lid = cleanLid;
      sock.user.number = userNum;
      sock.user.phone = userNum;
      poolAdd(cleanJid);
      if (cleanLid) poolAdd(cleanLid);
      if (cleanLid && cleanJid) app.caches.lidToPhone.set(cleanLid, cleanJid);
    }
  }
  enrichUser();
  const botInstance = {
    sock,
    userJid: targetPhoneJid,
    number: cleanNum,
    startTime: Date.now(),
    lastActivity: Date.now(),
    status: "CONNECTING",
    mode,
    speed: 120,
    qrAttempts: 0,
    pairAttempts: 0,
    failAttempts: 0,
    startedBy: options.startedBy || null,
    lastError: "",
    lastErrorAt: 0
  };
  botLog(
    cleanNum,
    "start",
    `mode ${mode}${options.startedBy ? ` · oleh ${options.startedBy}` : ""}`
  );
  const isRegistered = Boolean(savedCreds?.meJid);
  // Kedaluwarsa: setelah MAX_ATTEMPTS (3x) kode/QR tidak dipakai, sesi dibatalkan & dibersihkan, dashboard diberi tahu.
  function expireSession(kind) {
    clearTimeout(botInstance.pairRefresh);
    closeSock(botInstance);
    deleteJadiBot(cleanNum);
    try {
      options.onExpire?.(kind, MAX_ATTEMPTS);
    } catch {}
  }
  // kode diminta saat server siap menautkan (auth_qr / auth_pairing_required)
  let pairAsked = false;
  let pairRefresh = null;
  const wantsPair = !isRegistered && mode === "pair" && typeof options.onPairingCode === "function";
  const stillPairing = () =>
    wantsPair && botInstance.status !== "ONLINE" && !botInstance.stopped && !sessionReadyNow();
  const sessionReadyNow = () => Boolean(sock.authState?.creds?.me || sock.user?.id);
  async function notifyExpired(kind) {
    expireSession(kind);
    await actualParentSock
      ?.sendMessage(targetPhoneJid, {
        text: `–  *P A I R I N G  E X P I R E D*\n\nKode pairing kedaluwarsa setelah ${MAX_ATTEMPTS}x percobaan tanpa dipakai.\nSesi dibatalkan. Ketik *.jadibot pair* untuk mencoba lagi.`
      })
      .catch(() => {});
  }
  async function askPairingCode() {
    if (!wantsPair || pairAsked) return;
    pairAsked = true;
    try {
      botInstance.pairAttempts += 1;
      if (botInstance.pairAttempts > MAX_ATTEMPTS) return void notifyExpired("pair");
      let code = await sock.requestPairingCode(cleanNum);
      code = code?.match(/.{1,4}/g)?.join("-") || code;
      options.onPairingCode(code, botInstance.pairAttempts, MAX_ATTEMPTS);
      clearTimeout(pairRefresh);
      pairRefresh = botInstance.pairRefresh = setTimeout(() => {
        pairAsked = false; // kode kedaluwarsa: auth_qr berikutnya meminta yang baru
      }, 170e3);
      pairRefresh.unref?.();
    } catch (err) {
      botInstance.pairAttempts = Math.max(0, botInstance.pairAttempts - 1);
      console.error(chalk.red(`[JADIBOT PAIR ERROR: ${cleanNum}]`), err?.message || err);
    }
  }
  if (wantsPair) {
    sock.client.on("auth_qr", () => askPairingCode().catch(() => {}));
    sock.client.on("auth_pairing_required", () => {
      pairAsked = false;
      askPairingCode().catch(() => {});
    });
  }
  sock.ev.on("creds.update", async () => {
    enrichUser();
    setRegistered(cleanNum, true);
  });
  function reconnectLoop(delay = 3e3) {
    if (app.jadibot.reconnectTimers.has(cleanNum)) {
      clearTimeout(app.jadibot.reconnectTimers.get(cleanNum));
    }
    const timer = setTimeout(() => {
      app.jadibot.reconnectTimers.delete(cleanNum);
      if (sessionReady(cleanNum)) {
        const activeParent = app.runtime.mainSock || parentSock;
        startJadiBot(activeParent, targetPhoneJid, options).catch(e => {
          console.error(chalk.red(`[JADIBOT RECONNECT ERROR: ${cleanNum}]`), e.message);
        });
      }
    }, delay);
    app.jadibot.reconnectTimers.set(cleanNum, timer);
  }
  sock.ev.on("connection.update", async ({ connection, lastDisconnect, qr }) => {
    if (qr && !isRegistered && mode === "qr" && typeof options.onQR === "function") {
      botInstance.qrAttempts += 1;
      if (botInstance.qrAttempts > MAX_ATTEMPTS) {
        console.log(
          chalk.gray(`[ JADIBOT ] `) + chalk.yellow(`Batas scan QR code tercapai: ${cleanNum}`)
        );
        expireSession("qr");
        await actualParentSock
          ?.sendMessage(targetPhoneJid, {
            text: `–  *Q R  L I M I T*\n\nQR code tidak dipindai setelah 3x percobaan.\nSesi dibatalkan. Ketik *.jadibot qr* untuk mengulang.`
          })
          .catch(() => {});
        return;
      }
      try {
        const qrBuffer = await QRCode.toBuffer(qr, {
          scale: 8,
          margin: 2
        });
        options.onQR(qrBuffer, botInstance.qrAttempts, MAX_ATTEMPTS);
      } catch (err) {
        console.error(chalk.red(`[JADIBOT QR ERROR: ${cleanNum}]`), err.message);
      }
    }
    if (connection === "open") {
      botInstance.failAttempts = 0;
      enrichUser();
      setRegistered(cleanNum, true);
      botInstance.status = "ONLINE";
      botInstance.startTime = Date.now();
      botInstance.lastError = "";
      botLog(cleanNum, "online", "terhubung");
      botInstance.lastActivity = Date.now();
      botInstance.qrAttempts = 0;
      botInstance.pairAttempts = 0;
      setTimeout(() => {
        sock.sendPresenceUpdate("available").catch(() => {});
      }, 1500);
      setTimeout(() => {
        sock.resyncAppState(["regular_low"], false).catch(() => {});
      }, 3500);
      app.jadibot.bots.set(cleanNum, botInstance);
      app.db.jadibot[cleanNum] = {
        number: cleanNum,
        jid: targetPhoneJid,
        connectedAt: app.db.jadibot[cleanNum]?.connectedAt || Date.now(),
        lastActive: Date.now(),
        platform: "zapo-js (SQLite)",
        status: "ONLINE"
      };
      saveDB();
      const syncKey = `__grp_sync__${cleanNum}`;
      const lastSync = app.jadibot.groupCache.get(syncKey) || 0;
      if (Date.now() - lastSync > 60 * 60 * 1e3) {
        setTimeout(async () => {
          try {
            app.jadibot.groupCache.set(syncKey, Date.now());
            const allGroups = await sock.groupFetchAllParticipating();
            for (const [jid, meta] of Object.entries(allGroups ?? {})) {
              app.jadibot.groupCache.set(serialize.decodeJid(jid), {
                data: meta,
                time: Date.now()
              });
            }
            queueFlush();
          } catch {}
        }, 5e3);
      }
      const botName = sock.user?.name || `Sub-Bot (+${cleanNum})`;
      console.log(chalk.gray(`[ JADIBOT ] `) + chalk.green(`${botName} terhubung (Mode Numpang).`));
      setTimeout(async () => {
        await actualParentSock
          ?.sendMessage(targetPhoneJid, {
            text: `–  *J A D I B O T  -  C O N N E C T E D*\n\nSub-Bot berhasil aktif dan menumpang pada server Bot Utama.\n\n┌  ◦  *Nomor* : +${cleanNum}\n│  ◦  *Status* : Online (Numpang)\n└  ◦  *Waktu* : ${new Date().toLocaleString(
              "id-ID",
              {
                timeZone: "Asia/Jakarta"
              }
            )} WIB\n\n_Ketik *.menu* untuk mulai menggunakan._`
          })
          .catch(() => {});
      }, 4e3);
    }
    if (connection === "close") {
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      if (statusCode === 515) {
        console.log(
          chalk.gray(`[ JADIBOT ] `) +
            chalk.cyan(`Server meminta restart; zapo-js menyambung ulang otomatis: ${cleanNum}`)
        );
        setTimeout(() => {
          if (!sock.client.getState().connected && !app.jadibot.reconnectTimers.has(cleanNum))
            reconnectLoop(500);
        }, 9e3);
        return;
      }
      console.log(
        chalk.gray(`[ JADIBOT ] `) +
          chalk.yellow(`Koneksi terputus: ${cleanNum} (Status: ${statusCode})`)
      );
      if (botInstance.status === "ONLINE") botInstance.status = "OFFLINE";
      botInstance.lastError = `terputus (${statusCode ?? "?"})`;
      botInstance.lastErrorAt = Date.now();
      botLog(cleanNum, "close", `status ${statusCode ?? "?"}`);
      if (app.db.jadibot[cleanNum]) {
        app.db.jadibot[cleanNum].status = "OFFLINE";
        app.db.jadibot[cleanNum].lastActive = Date.now();
        saveDB();
      }
      if (sock.user?.jid) poolDel(sock.user.jid);
      if (sock.user?.lid) poolDel(sock.user.lid);
      if (app.jadibot.bots.has(cleanNum)) app.jadibot.bots.delete(cleanNum);
      closeSock(botInstance);
      if (statusCode === 401 || statusCode === wa.DisconnectReason.loggedOut) {
        if (app.jadibot.reconnectTimers.has(cleanNum)) {
          clearTimeout(app.jadibot.reconnectTimers.get(cleanNum));
          app.jadibot.reconnectTimers.delete(cleanNum);
        }
        deleteJadiBot(cleanNum);
        await actualParentSock
          ?.sendMessage(targetPhoneJid, {
            text: `–  *J A D I B O T  -  L O G O U T*\n\nSesi Jadibot telah keluar dari akun WhatsApp kamu. Silakan pairing ulang jika ingin menggunakan fitur ini kembali.`
          })
          .catch(() => {});
        return;
      }
      if (
        statusCode === wa.DisconnectReason.connectionLost ||
        statusCode === wa.DisconnectReason.connectionClosed ||
        statusCode === 408 ||
        statusCode === 428 ||
        statusCode === 503
      ) {
        return reconnectLoop(3e3);
      }
      if (statusCode === wa.DisconnectReason.connectionReplaced) {
        return reconnectLoop(8e3);
      }
      if (statusCode === 403) {
        deleteJadiBot(cleanNum);
        return;
      }
      if (sessionReady(cleanNum)) {
        return reconnectLoop(5e3);
      } else {
        deleteJadiBot(cleanNum);
      }
    }
  });
  sock.ev.on("messages.upsert", async ({ type, messages }) => {
    botInstance.lastActivity = Date.now();
    if (type !== "notify" && type !== "append") return;
    const parentBotJid = serialize.decodeJid(
      actualParentSock?.user?.id || actualParentSock?.user?.jid || ""
    );
    for (const msg of messages) {
      const _jid = msg.key?.remoteJid;
      let _presenceActive = false;
      function _pausePresence() {
        if (!_presenceActive || !_jid) return;
        _presenceActive = false;
        sock.sendPresenceUpdate("paused", _jid).catch(() => {});
      }
      try {
        const jid = msg.key?.remoteJid;
        const msgId = msg.key?.id;
        if (!jid || !msgId) continue;
        if (jid === "status@broadcast" || jid.endsWith("@newsletter")) continue;
        const subBotLockKey = `jadibot_msg_${cleanNum}_${jid}_${msgId}`;
        if (!acquireLock(subBotLockKey, 4e3)) continue;
        const senderRaw = msg.key?.participant || msg.participant || jid;
        const senderClean = serialize.decodeJid(senderRaw);
        if (!msg.key.fromMe) {
          if (senderClean === parentBotJid) continue;
          if (app.runtime.jidPool.has(senderClean)) continue;
        }
        const extracted = wa.getContent(msg.message) || msg.message;
        if (!extracted) continue;
        if (app.config?.autoRead !== false && !msg.key.fromMe) {
          setTimeout(
            () => {
              sock.readMessages([msg.key]).catch(() => {});
            },
            Math.floor(Math.random() * 400) + 300
          );
        }
        const rawM = serialize.unwrapMessage(msg.message) || msg.message;
        if (rawM) {
          app.caches.messages.set(msgId, {
            rawMessage: rawM,
            message: rawM,
            msg,
            sender: senderRaw,
            timestamp: Date.now()
          });
        }
        if (msg.key?.participant && msg.key?.participant.endsWith("@lid")) {
          const rawSender =
            msg.participant || msg.key.participantJid || msg.key.participantAlt || jid;
          if (rawSender && !rawSender.endsWith("@lid")) {
            app.caches.lidToPhone.set(
              serialize.decodeJid(msg.key.participant),
              serialize.decodeJid(rawSender)
            );
          }
        }
        const ctx = await serialize.smsg(sock, msg);
        if (!ctx) continue;
        ctx.loader = app.runtime.loader;
        ctx.isJadiBot = true;
        ctx.jadiBotNumber = cleanNum;
        ctx.parentSock = actualParentSock;
        const _text = String(ctx.text || ctx.body || "").trim();
        const _prefixes = Array.isArray(app.config?.prefix)
          ? app.config.prefix
          : typeof app.config?.prefix === "string"
            ? [app.config.prefix]
            : [".", "!", "/", "#"];
        const _hasPrefix = _text && _prefixes.some(p => _text.startsWith(p));
        const _firstWord = _text.split(/\s+/)[0]?.toLowerCase() ?? "";
        const _isNoprefix = Boolean(
          app.config?.noprefix && app.runtime.loader?.getCommand?.(_firstWord)
        );
        if ((_hasPrefix || _isNoprefix) && app.config?.autoTyping && !msg.key.fromMe) {
          sock.sendPresenceUpdate("composing", jid).catch(() => {});
          _presenceActive = true;
        }
        try {
          await onMsg(sock, msg, ctx, {
            cmd: app.runtime.loader
          });
        } catch (e) {
          console.error(chalk.red(`[JADIBOT ERROR +${cleanNum}]`), e.message);
        } finally {
          _pausePresence();
        }
      } catch {
        _pausePresence();
      }
    }
  });
  try {
    await sock.connect();
  } catch (e) {
    console.error(chalk.red(`[JADIBOT CONNECT ERROR: ${cleanNum}]`), e?.message || e);
    reconnectLoop(5e3);
  }
  return botInstance;
}
async function deleteJadiBot(number) {
  const cleanNum = String(number).replaceAll(/\D/g, "");
  const sessionPath = path.join(JADIBOT_DIR, cleanNum);
  const sessionDbKey = `jadibot_${cleanNum}`;
  if (app.jadibot.reconnectTimers.has(cleanNum)) {
    clearTimeout(app.jadibot.reconnectTimers.get(cleanNum));
    app.jadibot.reconnectTimers.delete(cleanNum);
  }
  if (app.jadibot.bots.has(cleanNum)) {
    closeSock(app.jadibot.bots.get(cleanNum));
    app.jadibot.bots.delete(cleanNum);
  }
  if (app.caches.authKeys?.[sessionDbKey]) {
    delete app.caches.authKeys[sessionDbKey];
  }
  if (app.db?.jadibot?.[cleanNum]) {
    delete app.db.jadibot[cleanNum];
  }
  if (app.db?.auth?.[sessionDbKey]) {
    delete app.db.auth[sessionDbKey];
  }
  saveDB();
  setRegistered(cleanNum, false);
  try {
    if (app.stores.zapoJadi) await app.stores.zapoJadi.session(`jadibot_${cleanNum}`).destroy?.();
  } catch {}
  if (fs.existsSync(sessionPath)) {
    try {
      fs.rmSync(sessionPath, {
        recursive: true,
        force: true
      });
    } catch {}
  }
  return true;
}

/** Hentikan satu sub-bot (tanpa menghapus sesinya): timer reconnect dibersihkan, socket ditutup. */
function stopJadiBot(number) {
  const n = String(number).replaceAll(/\D/g, "");
  const t = app.jadibot.reconnectTimers.get(n);
  if (t) {
    clearTimeout(t);
    app.jadibot.reconnectTimers.delete(n);
  }
  let stopped = false;
  for (const map of [app.jadibot.bots, app.jadibot.starting]) {
    const inst = map.get(n);
    if (!inst) continue;
    try {
      closeSock(inst);
    } catch {}
    inst.status = "OFFLINE";
    map.delete(n);
    stopped = true;
  }
  return stopped;
}
function subBots() {
  jbDir();
  const registry = readRegistry();
  const diskSessions = Object.keys(registry);
  const dbSessions = Object.keys(app.db?.jadibot ?? {});
  const liveSessions = [...app.jadibot.bots.keys(), ...(app.jadibot.starting?.keys?.() ?? [])];
  const allNumbers = [...new Set([...diskSessions, ...dbSessions, ...liveSessions])];
  return allNumbers.map(num => {
    const instance = app.jadibot.bots.get(num) || app.jadibot.starting?.get(num);
    const dbRecord = app.db?.jadibot?.[num] ?? {};
    const reg = registry[num] || {};
    const pending = app.jadibot.pending?.get(num) || null;
    const online = instance?.status === "ONLINE";
    const connecting =
      instance && ["CONNECTING", "PAIRING", "RECONNECTING"].includes(instance.status);
    const paused = Boolean(reg.paused);
    const status = online
      ? "ONLINE"
      : connecting
        ? String(instance.status)
        : pending
          ? pending.expired
            ? "EXPIRED"
            : "PAIRING"
          : paused
            ? "PAUSED"
            : "OFFLINE";
    return {
      number: num,
      jid: `${num}@s.whatsapp.net`,
      label: reg.label || "",
      status,
      paused,
      mode: instance?.mode || dbRecord.mode || "pair",
      ready: Boolean(reg.registeredAt),
      uptime: online && instance?.startTime ? Date.now() - instance.startTime : 0,
      connectedAt: dbRecord.connectedAt || instance?.startTime || null,
      lastActive: dbRecord.lastActive || instance?.lastActivity || null,
      lastError: instance?.lastError || "",
      lastErrorAt: instance?.lastErrorAt || 0,
      failAttempts: instance?.failAttempts || 0,
      attempts: { qr: instance?.qrAttempts || 0, pair: instance?.pairAttempts || 0 },
      startedBy: instance?.startedBy || null,
      platform: dbRecord.platform || "zapo-js (SQLite)",
      speed: online ? instance?.speed || 120 : 0,
      pending
    };
  });
}

/** Ringkasan untuk dashboard & .jadibot status. */
function jadibotStats() {
  const list = subBots();
  const by = status => list.filter(b => b.status === status).length;
  return {
    total: list.length,
    online: by("ONLINE"),
    offline: by("OFFLINE"),
    paused: list.filter(b => b.paused).length,
    pairing: list.filter(b => ["PAIRING", "CONNECTING", "RECONNECTING"].includes(b.status)).length,
    error: by("EXPIRED"),
    max: Number(app.config?.jadibot?.max) || 10
  };
}

/** Detail satu sub-bot + log terakhirnya. */
function botDetail(number) {
  const n = String(number).replaceAll(/\D/g, "");
  const row = subBots().find(b => b.number === n);
  return {
    ...(row || { number: n, status: "TIDAK ADA", paused: false, ready: false }),
    logs: botLogs(n)
  };
}

/** Mulai ulang satu sub-bot (sesi tetap dipakai). */
async function restartJadiBot(number, options = {}) {
  const n = String(number).replaceAll(/\D/g, "");
  if (!sessionReady(n) && !app.jadibot.bots.has(n)) {
    botLog(n, "restart", "gagal: belum ada sesi");
    throw new Error("Sub-bot ini belum punya sesi; pairing dulu.");
  }
  botLog(n, "restart", "diminta");
  stopJadiBot(n);
  setPaused(n, false);
  const parent = options.parentSock || app.runtime.mainSock;
  if (!parent) throw new Error("Bot utama belum siap.");
  const inst = await startJadiBot(parent, `${n}@s.whatsapp.net`, {
    mode: options.mode || "pair",
    startedBy: options.startedBy || null
  });
  if (inst) app.jadibot.starting.set(n, inst);
  return inst;
}

/** Jeda sub-bot: dihentikan sekarang dan tidak dipulihkan otomatis sampai di-resume. */
function pauseJadiBot(number) {
  const n = String(number).replaceAll(/\D/g, "");
  stopJadiBot(n);
  setPaused(n, true);
  botLog(n, "pause", "dijeda");
  return true;
}

/** Lanjutkan sub-bot yang dijeda. */
async function resumeJadiBot(number, options = {}) {
  const n = String(number).replaceAll(/\D/g, "");
  if (!sessionReady(n)) throw new Error("Sub-bot ini belum punya sesi; pairing dulu.");
  setPaused(n, false);
  botLog(n, "resume", "dilanjutkan");
  const parent = options.parentSock || app.runtime.mainSock;
  if (!parent) throw new Error("Bot utama belum siap.");
  const inst = await startJadiBot(parent, `${n}@s.whatsapp.net`, {
    mode: options.mode || "pair",
    startedBy: options.startedBy || null
  });
  if (inst) app.jadibot.starting.set(n, inst);
  return inst;
}
async function initBots(parentSock) {
  jbDir();
  app.runtime.mainSock = parentSock || app.runtime.mainSock;
  if (app.config?.jadibot?.autoRestore === false) {
    console.log(
      chalk.gray(`[ JADIBOT ] `) +
        chalk.yellow("Pemulihan otomatis dimatikan (config.jadibot.autoRestore).")
    );
    return;
  }
  const list = subBots();
  if (!list.length) return;
  console.log(
    chalk.gray(`[ JADIBOT ] `) +
      chalk.cyan(`Memulihkan ${list.length} sesi sub-bot secara bertahap...`)
  );
  for (const bot of list) {
    try {
      if (bot.paused) {
        console.log(chalk.gray(`[ JADIBOT ] `) + chalk.yellow(`Dilewati (dijeda): ${bot.number}`));
        continue;
      }
      if (sessionReady(bot.number)) {
        await startJadiBot(app.runtime.mainSock, bot.jid, {
          mode: "pair"
        });
        await new Promise(r => setTimeout(r, Number(app.config?.jadibot?.restoreDelayMs) || 3000));
      }
    } catch (e) {
      console.error(chalk.red(`[ JADIBOT RESTORE ERROR: ${bot.number} ]`), e.message);
    }
  }
  setTimeout(() => {
    for (const [num, inst] of app.jadibot.bots.entries()) {
      if (inst.status !== "ONLINE") continue;
      app.jadibot.groupCache.delete(`__grp_sync__${num}`);
    }
  }, 5e3);
}
setInterval(() => {
  try {
    if (!app.jadibot.bots || !app.jadibot.bots.size) return;
    for (const [num, inst] of app.jadibot.bots.entries()) {
      if (!inst.sock) continue;
      if (app.jadibot.reconnectTimers.has(num)) continue;
      if (isPaused(num)) continue; // dijeda pemilik: jangan hidupkan sendiri
      const isSocketDead = !inst.sock.ws || inst.sock.ws.readyState !== 1;
      if (isSocketDead && sessionReady(num)) {
        console.log(
          chalk.yellow(`⚠️ [JADIBOT WATCHDOG] WebSocket terputus (+${num}) — Reconnecting...`)
        );
        closeSock(inst);
        app.jadibot.bots.delete(num);
        startJadiBot(app.runtime.mainSock, inst.userJid, {
          mode: inst.mode || "pair"
        }).catch(() => {});
      }
    }
  } catch {}
}, 30 * 1e3);

export {
  JADIBOT_DIR,
  setRegistered,
  setPaused,
  isPaused,
  setBotLabel,
  botLog,
  botLogs,
  botDetail,
  jadibotStats,
  restartJadiBot,
  pauseJadiBot,
  resumeJadiBot,
  getSharedStore,
  flushGroups,
  cleanSession,
  sessionReady,
  startJadiBot,
  deleteJadiBot,
  stopJadiBot,
  subBots,
  initBots
};
