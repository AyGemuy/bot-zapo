import { plainCaps } from "@/ui/unicode.js";
import { sendSystem } from "@/ui/system-msg.js";
import { buildInput } from "@/ui/ai-input.js";
import { runScoped } from "@/core/scope.js";
import { applyInputFlags } from "@/core/input-flags.js";
import { noteDevice } from "@/client/wa/rich-compat.js";
import { take as takeToken } from "@/services/ratelimit.js";
import * as antilink from "@/core/antilink.js";
import * as protect from "@/core/protect.js";
import chalk from "chalk";

import * as serialize from "@/client/serialize.js";
import * as wa from "@/client/wa/index.js";
import { getRankTitle } from "@/helper/utils/util.js";
import db from "@/db/index.js";
import { badwordList } from "@/media/badword.js";
import * as quotedMod from "@/media/quoted.js";
import { apiBase } from "@/render/api-base.js";
import { cardUrl } from "@/render/fallback.js";
import * as brand from "@/ui/brand.js";
import * as cards from "@/ui/cards.js";
import { finishLoading, getReactions } from "@/ui/status.js";
import { runWithStyle } from "@/ui/style.js";

import { isDisabled as isFeatureDisabled } from "@/core/custom.js";
import * as magic from "@/core/magic.js";
import { applyLinkInput } from "@/core/link-input.js";
import { app } from "@/core/state.js";
import { LEVEL_GAIN, expNeeded } from "@/rpg/core.js";
import { msgTypeLabel } from "@/helper/utils/util.js";

import { TtlMap } from "@/helper/ttlmap.js";
import { RT } from "@/core/runtime.js";
const cooldowns = new TtlMap({ max: 20000, ttl: 15 * 60e3 });
app.caches.avatar ||= new Map();
const AVATAR_CACHE_TTL = 30 * 60 * 1e3;
function withTimeout(promise, ms = 2e3) {
  let timer;
  const timeout = new Promise(resolve => {
    timer = setTimeout(() => resolve(null), ms);
  });
  return Promise.race([promise?.catch?.(() => null) ?? Promise.resolve(null), timeout]).finally(
    () => clearTimeout(timer)
  );
}
async function cachedAvatar(sock, jid, fallback = null) {
  if (!jid) return fallback;
  let clean = serialize.decodeJid(jid);
  if (clean.endsWith("@lid")) {
    const rawNum = clean.split("@")[0].split(":")[0];
    const mapped = app.caches.lidToPhone?.get(rawNum);
    if (mapped) clean = `${mapped}@s.whatsapp.net`;
  }
  if (clean.includes("@lid")) return fallback;
  const cached = app.caches.avatar.get(clean);
  if (cached && Date.now() - cached.time < AVATAR_CACHE_TTL) return cached.url || fallback;
  try {
    const url =
      (await Promise.race([
        sock.profilePictureUrl(clean, "image").catch(() => null),
        new Promise(r => setTimeout(() => r(null), 1500))
      ])) || fallback;
    app.caches.avatar.set(clean, {
      url,
      time: Date.now()
    });
    return url;
  } catch {
    app.caches.avatar.set(clean, {
      url: fallback,
      time: Date.now()
    });
    return fallback;
  }
}
// cooldowns / userSpamMap berupa TtlMap: kedaluwarsa & disapu sendiri (tanpa setInterval / setTimeout per perintah)
const userSpamMap = new TtlMap({ max: 20000, ttl: 5 * 60e3 });

function tidyMentions(list = []) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(Boolean)
    .map(j => serialize.decodeJid(String(j).trim()))
    .filter(j => j.endsWith("@s.whatsapp.net") && !j.endsWith("@lid"));
}

function cleanQuote(msg, targetJid, isGroup) {
  if (!msg || !msg.key) return msg;
  if (msg.__fake || msg.key.remoteJid === "status@broadcast") return msg;
  let participant = msg.key.participant || msg.participant;
  if (participant?.endsWith("@lid")) {
    const lidNum = participant.split("@")[0].split(":")[0];
    const cachedNum = app.caches.lidToPhone?.get(lidNum);
    if (cachedNum) {
      participant = `${cachedNum}@s.whatsapp.net`;
    }
  }
  const cleanMsg = {
    ...msg,
    key: {
      ...msg.key,
      remoteJid: !isGroup ? targetJid : msg.key.remoteJid,
      participant: isGroup ? participant : undefined
    }
  };
  if (!isGroup) {
    delete cleanMsg.key.participant;
    delete cleanMsg.key.participantAlt;
    delete cleanMsg.key.remoteJidAlt;
  }
  return cleanMsg;
}

function formatDuration(ms) {
  const sec = Math.floor((ms / 1e3) % 60);
  const min = Math.floor((ms / (1e3 * 60)) % 60);
  const hrs = Math.floor((ms / (1e3 * 60 * 60)) % 24);
  const days = Math.floor(ms / (1e3 * 60 * 60 * 24));
  const parts = [];
  if (days) parts.push(`${days}d`);
  if (hrs) parts.push(`${hrs}h`);
  if (min) parts.push(`${min}m`);
  if (sec || parts.length === 0) parts.push(`${sec}s`);
  return parts.join(" ");
}

async function sendUiViewOnce(
  sock,
  jid,
  { title = "", subtitle = "", body = "", footer = "", media = null, buttons = [], mentions = [] },
  quoted = undefined
) {
  const cleanJid = serialize.decodeJid(jid);
  const isGroup = cleanJid.endsWith("@g.us");
  const safeMentions = tidyMentions(mentions);
  const botContext = brand.stripBrand({
    ...app.config?.utils?.contextInfo,
    mentionedJid: safeMentions,
    forwardingScore: 999,
    isForwarded: true
  });
  const safeQuoted = quoted ? cleanQuote(quoted, cleanJid, isGroup) : undefined;
  try {
    const btn = new serialize.Button(sock);
    if (body) btn.setBody(body);
    if (footer) btn.setFooter(footer);
    if (title) btn.setTitle(title);
    if (subtitle) btn.setSubtitle(subtitle);
    if (media) btn.setImage(media);
    serialize.applyButtons(btn, buttons);
    btn.setContextInfo(botContext);
    return await btn.send(cleanJid, {
      quoted: safeQuoted,
      mentions: safeMentions
    });
  } catch {
    const fallbackCaption =
      `–  *${(title || subtitle || "I N F O").toUpperCase()}*\n\n${body}\n\n_${footer}_`.trim();
    try {
      if (media) {
        const mediaObj = Buffer.isBuffer(media)
          ? media
          : typeof media === "string"
            ? {
                url: media
              }
            : media;
        return await serialize.sendSafe(
          sock,
          cleanJid,
          {
            image: mediaObj,
            caption: fallbackCaption,
            mentions: safeMentions,
            contextInfo: botContext
          },
          {
            quoted: safeQuoted
          }
        );
      }
      return await serialize.sendSafe(
        sock,
        cleanJid,
        {
          text: fallbackCaption,
          mentions: safeMentions,
          contextInfo: botContext
        },
        {
          quoted: safeQuoted
        }
      );
    } catch {
      return await serialize
        .sendSafe(
          sock,
          cleanJid,
          {
            text: fallbackCaption.replaceAll(/@\d+/g, "")
          },
          {
            quoted: safeQuoted
          }
        )
        .catch(() => {});
    }
  }
}
async function normLid(ctx, sock = null) {
  const groupPtcp = ctx.participants ?? [];
  const botLid = sock?.user?.lid ? serialize.decodeJid(sock.user.lid) : null;
  const botJid = sock?.user?.id ? wa.jidNorm(serialize.decodeJid(sock.user.id)) : null;
  const [newSender, newChat, newUserPhone] = await Promise.all([
    (async () => {
      if (ctx.sender?.endsWith("@lid")) {
        if (botLid && wa.sameUser(ctx.sender, botLid)) return botJid;
        return resolveLidFast(ctx.sender, sock, ctx.senderAlt || ctx.userPhoneJid, groupPtcp);
      }
      return ctx.sender;
    })(),
    (async () => {
      if (ctx.chat?.endsWith("@lid") && !ctx.isGroup) {
        return resolveLidFast(ctx.chat, sock, null, groupPtcp);
      }
      return ctx.chat;
    })(),
    (async () => {
      if (ctx.userPhoneJid?.endsWith("@lid")) {
        return resolveLidFast(ctx.userPhoneJid, sock, ctx.senderAlt, groupPtcp);
      }
      return ctx.userPhoneJid;
    })()
  ]);
  ctx.sender = newSender;
  if (newChat !== ctx.chat) {
    ctx.chat = newChat;
    ctx.id = newChat;
    ctx.from = newChat;
  }
  if (newUserPhone !== ctx.userPhoneJid) {
    ctx.userPhoneJid = newUserPhone;
    ctx.senderNumber = serialize.extractNum(newUserPhone);
  }
  if (ctx.botId && !ctx.botId.endsWith("@lid")) {
    ctx.botJid = wa.jidNorm(ctx.botId);
  }
  if (ctx.quoted) {
    const rawBotId = sock?.user?.id || sock?.user?.jid || ctx.botId || "";
    const activeBotJid = rawBotId ? wa.jidNorm(serialize.decodeJid(rawBotId)) : botJid;
    const activeBotLid = sock?.user?.lid
      ? serialize.decodeJid(sock.user.lid)
      : (ctx.botLid ?? null);
    ctx.quoted.chat = ctx.chat;
    ctx.quoted.from = ctx.chat;
    const validQuotedId = String(
      ctx.quoted.id || ctx.contextInfo?.stanzaId || ctx.quoted.key?.id || ""
    ).trim();
    ctx.quoted.id = validQuotedId;
    let quotedParticipant = ctx.quoted.sender || ctx.contextInfo?.participant;
    let quotedIsFromMe = ctx.quoted.isFromMe ?? ctx.quoted.fromMe ?? false;
    if (!ctx.isGroup) {
      if (ctx.isFromMe) {
        quotedParticipant = ctx.chat;
        quotedIsFromMe = false;
      } else {
        const isBotMsg = Boolean(
          validQuotedId.startsWith("3EB0") ||
          validQuotedId.startsWith("BAE5") ||
          quotedIsFromMe ||
          (activeBotLid && quotedParticipant && wa.sameUser(quotedParticipant, activeBotLid)) ||
          (activeBotJid && quotedParticipant && wa.sameUser(quotedParticipant, activeBotJid))
        );
        if (isBotMsg || !quotedParticipant || wa.sameUser(quotedParticipant, ctx.sender)) {
          quotedParticipant = activeBotJid;
          quotedIsFromMe = true;
        } else {
          quotedParticipant = ctx.sender;
          quotedIsFromMe = false;
        }
      }
    } else {
      if (quotedParticipant) {
        if (activeBotLid && wa.sameUser(quotedParticipant, activeBotLid)) {
          quotedParticipant = activeBotJid;
          quotedIsFromMe = true;
        } else if (activeBotJid && wa.sameUser(quotedParticipant, activeBotJid)) {
          quotedParticipant = activeBotJid;
          quotedIsFromMe = true;
        } else if (quotedParticipant.endsWith("@lid")) {
          quotedParticipant = await resolveLidFast(quotedParticipant, sock, null, groupPtcp);
          quotedIsFromMe = Boolean(activeBotJid && wa.sameUser(quotedParticipant, activeBotJid));
        }
      } else {
        quotedParticipant = quotedIsFromMe ? activeBotJid : ctx.sender;
      }
    }
    ctx.quoted.sender = quotedParticipant;
    ctx.quoted.senderNumber = serialize.extractNum(quotedParticipant);
    ctx.quoted.isFromMe = quotedIsFromMe;
    ctx.quoted.fromMe = quotedIsFromMe;
    ctx.quoted.isBot =
      quotedIsFromMe || Boolean(activeBotJid && wa.sameUser(quotedParticipant, activeBotJid));
    if (ctx.quoted.key) {
      ctx.quoted.key.remoteJid = ctx.chat;
      ctx.quoted.key.id = validQuotedId || ctx.quoted.key.id;
      ctx.quoted.key.fromMe = quotedIsFromMe;
      if (ctx.isGroup) {
        ctx.quoted.key.participant = quotedParticipant;
      } else {
        delete ctx.quoted.key.participant;
      }
    }
    if (ctx.quoted.fakeObj?.key) {
      ctx.quoted.fakeObj.key.remoteJid = ctx.chat;
      ctx.quoted.fakeObj.key.id = validQuotedId || ctx.quoted.fakeObj.key.id;
      ctx.quoted.fakeObj.key.fromMe = quotedIsFromMe;
      if (ctx.isGroup) {
        ctx.quoted.fakeObj.key.participant = quotedParticipant;
      } else {
        delete ctx.quoted.fakeObj.key.participant;
      }
    }
  }
}

function levelCard({
  avatar,
  username = "Player",
  currentLevel = 1,
  nextLevel = 2,
  userData = {},
  model
}) {
  try {
    const baseApi = apiBase();
    const now = new Date();
    const estDate = `EST. ${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")}`;
    const selectedModel = model ?? Math.floor(Math.random() * 5) + 1;
    const cleanUsername = String(username).replaceAll(/\s+/g, "_").slice(0, 10);
    const params = new URLSearchParams({
      sub_title: "PROTOCOL: LEVEL_UP_EVOLUTION",
      title_l: "LEVEL",
      title_r: `.${nextLevel}`,
      version: "RPG ENGINE V3.0",
      est: estDate,
      users: `Lv. ${nextLevel}`,
      u_title: getRankTitle(nextLevel),
      desc_title: "Character Evolution",
      desc: `Selamat kepada ${username}! Status karakter kamu berhasil meningkat ke Level ${nextLevel}. Pertahankan ritme bertualangmu!`,
      tag_a: `LVL_${nextLevel}`,
      tag_b: "EXP_BOOST",
      tag_c: "RANK_UP",
      adm_title: "Player Profile",
      adm_name: `@${cleanUsername}`,
      adm_stat: "ACTIVE",
      cr_name: "HP +20",
      cr_stat: "BUFF",
      ds_name: "ATK +3",
      ds_stat: "BUFF",
      act_title: "Attributes Load",
      avg_title: "MAX_HP",
      avg_count: String(userData.hpMax || 120),
      msg_title: "ATK",
      msg_count: String(userData.atk || 13),
      file_title: "DEF",
      file_count: String(userData.def || 7),
      avatar: avatar || "https://picsum.photos/seed/cyber/200/200",
      model: String(selectedModel)
    });
    return `${baseApi}/api/maker/grup/v1?${params.toString()}`;
  } catch {
    return "https://picsum.photos/seed/cyber/800/400";
  }
}
const LID_TIMEOUT = 2e3;

function _lidToPhone(jid) {
  if (!jid) return null;
  const clean = serialize.decodeJid(jid);
  if (!clean.endsWith("@lid")) return clean;
  const lidNum = clean.split("@")[0].split(":")[0];
  const cached = app.caches.lidToPhone?.get(lidNum);
  return cached ? `${cached}@s.whatsapp.net` : null;
}
async function resolveLidFast(jid, sock, alt = null, participants = []) {
  if (!jid) return jid;
  const clean = serialize.decodeJid(jid);
  if (!clean.endsWith("@lid")) return clean;
  const cached = _lidToPhone(clean);
  if (cached) return cached;
  if (alt && !alt.endsWith("@lid")) {
    const altClean = serialize.decodeJid(alt);
    const num = serialize.extractNum(altClean);
    if (num) {
      app.caches.lidToPhone.set(clean.split("@")[0].split(":")[0], num);
      return altClean;
    }
  }
  if (Array.isArray(participants) && participants.length) {
    const lidKey = clean.split("@")[0].split(":")[0];
    for (const p of participants) {
      const pLid = p?.lid ? serialize.decodeJid(p.lid) : null;
      const pPhone = p?.phoneNumber || p?.id || p?.jid;
      if (!pLid || !pPhone || pPhone.endsWith("@lid")) continue;
      const pLidKey = pLid.split("@")[0].split(":")[0];
      const pNum = serialize.extractNum(pPhone);
      if (pLidKey && pNum) app.caches.lidToPhone.set(pLidKey, pNum);
      if (pLidKey === lidKey && pNum) return serialize.decodeJid(pPhone);
    }
  }
  try {
    const resolved = await Promise.race([
      serialize.lidToPn(clean, sock, alt, participants),
      new Promise((_, rej) => setTimeout(() => rej(new Error("lid_timeout")), LID_TIMEOUT))
    ]);
    if (resolved && !resolved.endsWith("@lid")) {
      app.caches.lidToPhone.set(clean.split("@")[0].split(":")[0], serialize.extractNum(resolved));
      return resolved;
    }
  } catch {}
  return clean;
}
const USAGE_RE = /(usage|cara pakai|ᴄᴀʀᴀ ᴘᴀᴋᴀɪ|penggunaan|contoh|example|format)/i;
/** Contoh yang benar-benar bisa dijalankan dari `example` plugin (isian teks bebas diberi contoh). */
function exampleRows(command, P) {
  const list = [command?.example]
    .flat()
    .flatMap(x => String(x ?? "").split(/\n|\s{2,}\|\s{2,}|\s+atau\s+/))
    .map(x => x.trim().replaceAll(/<(query|prompt|teks|text)>/gi, "kucing lucu"))
    .filter(x => x && !/<[^>]*>|\[[^\]]*\]|@user/i.test(x))
    .map(x => (/^[^\w\s]/.test(x) ? x : P + x).slice(0, 200));
  return [...new Set(list)]
    .slice(0, 10)
    .map((id, i) => ({ title: `Contoh ${i + 1}`, description: id.slice(0, 72), id }));
}
/** Balasan "cara pakai" (tanpa tombol sendiri) otomatis diberi satu daftar: contoh + menu. */
function withUsage(ctx, command) {
  if (typeof ctx.reply !== "function") return;
  const P = ctx.prefix || ".";
  const rows = exampleRows(command, P);
  if (!rows.length) return;
  const list = {
    name: "single_select",
    params: {
      title: "▶️ Coba Contoh",
      sections: [
        { title: "Coba contoh", rows },
        {
          title: "Lainnya",
          rows: [{ title: "Menu", description: "Daftar semua fitur", id: `${P}menu` }]
        }
      ]
    }
  };
  const orig = ctx.reply;
  ctx.reply = (text, opts, ...rest) => {
    if (
      typeof text === "string" &&
      text.length < 1200 &&
      USAGE_RE.test(text) &&
      !opts?.interactiveButtons &&
      !opts?.noButtons
    ) {
      opts = { ...(opts ?? {}), interactiveButtons: [list] };
    }
    return orig.call(ctx, text, opts, ...rest);
  };
}
const _adminRefreshAt = new TtlMap({ max: 500, ttl: 3600e3 });
/** Ambil metadata grup terbaru (abaikan semua cache) lalu hitung ulang ctx.isAdmin/isBotAdmin. */
async function refreshAdmins(sock, ctx, chatId) {
  const last = _adminRefreshAt.get(chatId) || 0;
  if (Date.now() - last < 5000) return;
  _adminRefreshAt.set(chatId, Date.now());
  if (_adminRefreshAt.size > 500) _adminRefreshAt.delete(_adminRefreshAt.keys().next().value);
  try {
    app.caches.group?.delete(chatId);
    app.caches.groupMeta?.delete(chatId);
    const fresh = await withTimeout(sock.groupMetadata(chatId), 4000);
    if (!fresh) return;
    app.caches.group?.set(chatId, { data: fresh, time: Date.now() });
    ctx.groupMetadata = async () => fresh;
    await ctx.getAdminStatus();
  } catch {}
}
/** Perintah yang tetap dilayani di chat yang di-banchat/mute (pembuka kunci + ban/unban). */
const _gateSeen = new TtlMap({ max: 2000, ttl: 60e3 });
/** Catatan alasan pesan non-owner diabaikan (maks 1x/menit per alasan) agar "bot diam" mudah dilacak. */
function gateNote(msg) {
  const now = Date.now();
  if (now - (_gateSeen.get(msg) || 0) < 6e4) return;
  _gateSeen.set(msg, now);
  console.log(`[GATE] ${msg}`);
}
const LOCK_EXEMPT = new Set([
  "banchat",
  "unbanchat",
  "bangc",
  "unbangc",
  "botban",
  "botunban",
  "mute",
  "unmute",
  "mutegc",
  "unmutegc",
  "ban",
  "unban",
  "banuser",
  "unbanuser"
]);

const onMsg = (sock, msg, ctx, opts) => runScoped(() => onMsgRun(sock, msg, ctx, opts));

async function onMsgRun(sock, msg, ctx, { cmd }) {
  if (!ctx || !msg) return;
  app.runtime.loader = cmd;
  app.runtime.loader = cmd;
  app.caches.messages ||= new Map();
  const keyId = msg.key?.id || ctx.key?.id;
  if (keyId) {
    const existingCache = app.caches.messages.get(keyId);
    if (!ctx.isEdited) {
      // edit tanpa perubahan teks tidak dieksekusi ulang (rumus sama dengan app.js onMsgUpdate)
      const m0 = msg.message ?? {};
      app.caches.editSeen?.set(
        keyId,
        String(
          m0.conversation ||
            m0.extendedTextMessage?.text ||
            Object.values(m0).find(v => v?.caption)?.caption ||
            ""
        )
      );
    }
    app.caches.messages.set(keyId, {
      ...(typeof existingCache === "object" && existingCache !== null ? existingCache : {}),
      ...ctx,
      msg,
      rawMessage: msg.message || ctx.rawMessage,
      message: msg.message || ctx.rawMessage,
      sender: ctx.sender || msg.key?.participant || msg.key?.remoteJid,
      chat: ctx.id || ctx.chat || msg.key?.remoteJid,
      text: ctx.text || serialize.msgText(msg.message || msg) || "",
      isEdited: Boolean(ctx.isEdited),
      isFromMe: Boolean(msg.key?.fromMe || ctx.isFromMe),
      quoted: ctx.quoted ?? null,
      timestamp: Date.now()
    });
    if (app.caches.messages.size > 2500) {
      const oldestKey = app.caches.messages.keys().next().value;
      app.caches.messages.delete(oldestKey);
    }
  }
  const rawSender = ctx.sender || msg.key?.participant || msg.key?.remoteJid;
  const rawSenderAlt = msg.key?.participantAlt || msg.key?.remoteJidAlt || ctx.senderAlt;
  const sender = await resolveLidFast(serialize.decodeJid(rawSender), sock, rawSenderAlt);
  const senderAlt = rawSenderAlt ? serialize.decodeJid(rawSenderAlt) : null;
  const rawChatId = serialize.decodeJid(ctx.id || ctx.chat || msg.key?.remoteJid);
  const isGroup = rawChatId?.endsWith("@g.us") || Boolean(ctx.group || ctx.isGroup);
  if (!sender || sender === "status@broadcast" || sender.endsWith("@newsletter")) return;
  const userPhoneJid = !sender.endsWith("@lid")
    ? sender
    : senderAlt && !senderAlt.endsWith("@lid")
      ? senderAlt
      : sender;
  const senderNumber = serialize.extractNum(userPhoneJid);
  if (isGroup && msg.key) {
    if (msg.key.participant?.endsWith("@lid")) {
      msg.key.participant = userPhoneJid;
    }
    delete msg.key.participantAlt;
    delete msg.key.remoteJidAlt;
  }
  const chatId = isGroup
    ? rawChatId
    : userPhoneJid && !userPhoneJid.endsWith("@lid")
      ? userPhoneJid
      : sender;
  const msgId = String(keyId || msg.key?.id || ctx.key?.id || "");
  const isFromMe = Boolean(msg.key?.fromMe || ctx.isFromMe);
  const botId = serialize.decodeJid(sock.user?.id || sock.user?.jid || "");
  const botLid = sock.user?.lid ? serialize.decodeJid(sock.user.lid) : null;
  const botJid = wa.jidNorm(botId || "");
  const isBotMyself = Boolean(
    isFromMe ||
    wa.sameUser(sender, botJid) ||
    (botLid && wa.sameUser(sender, botLid)) ||
    (senderAlt && wa.sameUser(senderAlt, botJid)) ||
    (senderAlt && botLid && wa.sameUser(senderAlt, botLid))
  );
  const rawOwners = [
    ...(Array.isArray(app.config?.owner) ? app.config.owner.flat(Infinity) : [app.config?.owner]),
    app.config?.author?.number
  ].filter(Boolean);
  const ownerNumbers = new Set();
  const ownerJids = new Set();
  for (const o of rawOwners) {
    const num = String(o).replaceAll(/\D/g, "");
    if (num.length >= 6) {
      ownerNumbers.add(num);
      ownerJids.add(`${num}@s.whatsapp.net`);
    }
  }
  function checkIsOwner(candidates = []) {
    return candidates.filter(Boolean).some(cand => {
      const cleanCand = serialize.decodeJid(cand);
      const candNum = serialize.extractNum(cleanCand);
      return (
        ownerJids.has(cleanCand) ||
        ownerNumbers.has(candNum) ||
        ownerJids.has(wa.jidNorm(cleanCand))
      );
    });
  }
  let isOwnerJid = checkIsOwner([
    sender,
    senderAlt,
    userPhoneJid,
    ctx.sender,
    ctx.senderAlt,
    ctx.userPhoneJid,
    ctx.senderNumber,
    rawSender,
    rawSenderAlt
  ]);
  // akun bot sendiri (fromMe) dianggap owner pada selfbot ATAU mode self (perintah wajib berprefix, lihat bawah)
  const ownAcct = isFromMe && (app.config?.selfbot === true || app.config?.self === true);
  let isOwner = isOwnerJid || ownAcct || ctx.isOwner === true;
  let isROwner = isOwnerJid || ownAcct || ctx.isROwner === true;
  // Penanda bot lain: hanya pola ID yang benar-benar khas (Baileys lama "BAE5…" 16 karakter, "XYZ0…").
  // ID "3EB0…"/"B1E…" TIDAK dipakai: itu juga ID WhatsApp Web/Desktop/iOS pengguna biasa (dulu salah menandai orang sebagai bot).
  const isForeignBot = Boolean(
    ctx.isForeignBot || (msgId && (/^BAE5[0-9A-F]{12}$/i.test(msgId) || msgId.startsWith("XYZ0")))
  );
  const isRealUserDevice = Boolean(
    !isForeignBot &&
    (/^3A.{18}$/.test(msgId) ||
      /^([0-9A-F]{21}|[0-9A-F]{32})$/i.test(msgId) ||
      /^(3EB0.{16}|3EB0.{18})$/.test(msgId))
  );
  app.runtime.jidPool ||= new Set();
  const cleanTargetJid = serialize.decodeJid(userPhoneJid);
  const targetUserDb = app.db?.user?.[cleanTargetJid];
  if (isOwner || isBotMyself || isRealUserDevice) {
    if (
      app.runtime.jidPool.has(cleanTargetJid) ||
      app.runtime.jidPool.has(serialize.decodeJid(sender))
    ) {
      app.runtime.jidPool.delete(cleanTargetJid);
      app.runtime.jidPool.delete(serialize.decodeJid(sender));
    }
    if (targetUserDb && targetUserDb.isBot === true && !isBotMyself) {
      targetUserDb.isBot = false;
      targetUserDb.unbannedBotAt = Date.now();
      db.write(app.db).catch(() => {});
    }
  }
  const isExternalBot = Boolean(
    !isOwner &&
    !isBotMyself &&
    !isRealUserDevice &&
    (isForeignBot ||
      ctx.isBot ||
      app.runtime.jidPool.has(serialize.decodeJid(sender)) ||
      app.runtime.jidPool.has(cleanTargetJid))
  );
  const isBot = isBotMyself || isExternalBot;
  function ensureUsr(jid, name) {
    if (!jid) return null;
    const clean = serialize.decodeJid(jid);
    db.ensureUser?.(clean, name);
    app.db ||= {};
    app.db.user ||= {};
    app.db.user[clean] ||= {};
    const u = app.db.user[clean];
    if (typeof u.chatCount !== "object" || !u.chatCount) u.chatCount = {};
    if (typeof u.exp !== "number") u.exp = 0;
    if (typeof u.money !== "number") u.money = 1e3;
    if (typeof u.level !== "number") u.level = 1;
    if (typeof u.limit !== "number")
      u.limit = app.config?.limit?.free || app.config?.defaultLimit || 20;
    if (typeof u.registered !== "boolean") u.registered = false;
    u.name ||= name || serialize.extractNum(clean);
    if (isBotMyself) {
      u.isBot = false;
      u.isOfficialBot = true;
    } else if (clean === userPhoneJid && isExternalBot && !isOwner) {
      u.isBot = true;
      app.runtime.jidPool.add(clean);
    } else if (isOwner || isRealUserDevice) {
      u.isBot = false;
      app.runtime.jidPool.delete(clean);
    }
    return u;
  }
  let groupData = null;
  const rawSenderName = String(ctx.pushname || ctx.pushName || "");
  if (isGroup && chatId) {
    try {
      db.ensureGroup?.(chatId);
      groupData = app.db?.group?.[chatId] ?? null;
      const targetChatJid = isBotMyself ? botJid : userPhoneJid;
      const targetName = isBotMyself ? app.config?.name || "Bot" : rawSenderName || senderNumber;
      const uDb = ensureUsr(targetChatJid, targetName);
      if (uDb && !ctx.isEdited) {
        uDb.chatCount[chatId] = (uDb.chatCount[chatId] ?? 0) + 1;
        (uDb.lastChat ??= {})[chatId] = Date.now(); // dasar deteksi sider
      }
    } catch {}
  }
  if (isBotMyself && !app.config?.selfbot && app.config?.self !== true) return;
  const userData = ensureUsr(userPhoneJid, rawSenderName || senderNumber);
  if (userData?.ownerAcces === true) isOwner = true;
  let isPremium = Boolean(userData?.premium?.status || isOwner);
  if (userData && ctx.pushname && userData.name !== ctx.pushname) {
    userData.name = ctx.pushname;
  }
  ctx.sock = sock;
  ctx.sender = userPhoneJid;
  ctx.senderAlt = senderAlt;
  ctx.userPhoneJid = userPhoneJid;
  ctx.senderNumber = senderNumber;
  ctx.chat = chatId;
  ctx.from = chatId;
  ctx.id = chatId;
  ctx.isGroup = isGroup;
  ctx.isFromMe = isFromMe;
  ctx.isBot = isBot;
  ctx.botId = botId;
  ctx.botLid = botLid;
  ctx.isOwner = isOwner;
  ctx.isROwner = isROwner;
  ctx.isPremium = isPremium;
  ctx.user = userData;
  ctx.groupData = isGroup ? groupData : null;
  ctx.db = app.db;
  ctx.botJid = botJid;
  if (isGroup) {
    try {
      let cachedMeta = app.caches.group?.get(chatId)?.data;
      if (!cachedMeta) {
        cachedMeta = await withTimeout(sock.groupMetadata(chatId), 3e3);
        if (cachedMeta) {
          app.caches.group?.set(chatId, {
            data: cachedMeta,
            time: Date.now()
          });
        }
      }
      if (cachedMeta) {
        ctx.groupMetadata = async () => cachedMeta;
        ctx.participants = cachedMeta.participants ?? [];
      }
      if (typeof ctx.getAdminStatus === "function") {
        await withTimeout(ctx.getAdminStatus(), 2500);
      }
      if (!isOwner) {
        isOwnerJid = checkIsOwner([
          ctx.sender,
          ctx.senderAlt,
          ctx.userPhoneJid,
          ctx.senderNumber,
          sender,
          userPhoneJid
        ]);
        isOwner = isOwnerJid || ownAcct || ctx.isOwner || userData?.ownerAcces === true;
        isROwner = isOwnerJid || ownAcct || ctx.isROwner;
        isPremium = Boolean(userData?.premium?.status || isOwner);
        ctx.isOwner = isOwner;
        ctx.isROwner = isROwner;
        ctx.isPremium = isPremium;
      }
    } catch (grpErr) {
      console.error(chalk.yellow(`[GROUP SYNC WARNING] ${chatId}:`), grpErr?.message || grpErr);
    }
  }
  await normLid(ctx, sock);
  let textBody = "";
  if (msg.pollUpdates || ctx.pollUpdates || msg.update?.pollUpdates) {
    const pUpdates = msg.pollUpdates || ctx.pollUpdates || msg.update?.pollUpdates;
    if (Array.isArray(pUpdates) && pUpdates.length > 0) {
      const pollCreation = ctx.quoted?.message || ctx.quoted?.rawMessage;
      if (pollCreation) {
        const userJid = sock?.user?.lid
          ? wa.jidNorm(sock.user.lid)
          : wa.jidNorm(sock?.user?.id ?? "");
        const aggregate = wa.pollVotes(
          {
            message: pollCreation,
            pollUpdates: pUpdates
          },
          userJid
        );
        const chosen = aggregate.find(opt => opt.voters?.some(v => wa.sameUser(v, ctx.sender)));
        if (chosen?.name) textBody = chosen.name;
      }
    }
  }
  textBody ||= (
    ctx.selectedId ||
    ctx.selectedRowId ||
    (typeof ctx.text === "string" && ctx.text.trim()) ||
    serialize.getBody(ctx.rawMessage || msg?.message || msg) ||
    ""
  ).trim();
  ctx.text = textBody;
  ctx.body = textBody;
  // Satu sumber setelan proteksi: nilai grup, lalu bawaan global (.setbot proteksi), lalu kode.
  const protectSet = protect.settings(groupData, app.config);
  const isAntiBotActive = isGroup && (protectSet.antibot === true || app.config?.antiBot === true);
  if (isAntiBotActive && isExternalBot && !isFromMe && !isOwner) {
    if (ctx.isBotAdmin) {
      await ctx.delete().catch(() => {});
    }
    const antiBotNotice =
      `Terdeteksi aktivitas bot lain di dalam grup.\n\n` +
      `┌  ◦  *User* : @${senderNumber}\n` +
      `│  ◦  *Aksi* : Pesan telah dihapus otomatis\n` +
      `└  ◦  *Status* : Bot Unauthorized\n\n` +
      `_Silakan admin klik tombol di bawah jika ingin mengeluarkan bot ini dari grup._`;
    const prefix = ctx.prefix || ".";
    const buttons = [
      {
        name: "quick_reply",
        display_text: "🚫 Kick Bot Ini",
        id: `${prefix}kick @${senderNumber}`
      },
      {
        name: "quick_reply",
        display_text: "📜 Rules Grup",
        id: `${prefix}rules`
      }
    ];
    await sendUiViewOnce(sock, chatId, {
      title: "–  A N T I - B O T",
      subtitle: "Aktivitas Bot Terdeteksi",
      body: antiBotNotice,
      footer: app.config?.name || "bot-zapo",
      buttons,
      mentions: [userPhoneJid]
    });
    return;
  }
  // ── Proteksi grup: anti tagstory (status grup), anti tagall, anti virtex ──
  // Satu setelan: `.setgroup` per grup, `.setbot proteksi` untuk bawaan semua grup.
  if (isGroup && !isOwner) {
    const pr = protectSet;
    const bolehHapus = Boolean(ctx.isBotAdmin);
    const cooldown = (app.caches.protectWarn ||= new Map());
    const bolehWarn = kind => {
      const k = `${chatId}:${userPhoneJid}:${kind}`;
      const last = cooldown.get(k) || 0;
      if (Date.now() - last < 60000) return false;
      cooldown.set(k, Date.now());
      if (cooldown.size > 500) cooldown.delete(cooldown.keys().next().value);
      return true;
    };
    const peringatan = async (judul, alasan, ekstra = "") => {
      if (!bolehWarn(judul)) return;
      await ctx
        .reply(
          `–  *${judul}*\n\n` +
            `▸ *User* : @${senderNumber}\n` +
            `▸ *Alasan* : ${alasan}\n` +
            `▸ *Aksi* : ${bolehHapus ? "pesan dihapus otomatis" : "bot belum jadi admin, pesan dibiarkan"}${ekstra}\n\n` +
            `_Matikan lewat ${ctx.prefix || "."}setgroup ${judul.includes("TAGALL") ? "antitagall" : judul.includes("TAGSTORY") ? "antitagstory" : "antivirtex"} off bila tidak diperlukan._`,
          { mentions: [userPhoneJid] }
        )
        .catch(() => {});
    };
    if (pr.antitagstory) {
      const st = protect.tagstory(msg.message || ctx.rawMessage || msg);
      if (st.hit) {
        if (bolehHapus) await ctx.delete().catch(() => {});
        await peringatan(
          "A N T I - T A G S T O R Y",
          "status grup menandai member",
          `\n▸ *Jenis* : ${st.jenis}`
        );
        return;
      }
    }
    if (!ctx.isAdmin) {
      if (pr.antitagall) {
        const ta = protect.tagallOf(
          {
            text: textBody,
            mentioned: ctx.mentionedJid || [],
            participants: ctx.participants || []
          },
          pr
        );
        if (ta.hit) {
          if (bolehHapus) await ctx.delete().catch(() => {});
          await peringatan("A N T I - T A G A L L", ta.alasan);
          return;
        }
      }
      if (pr.antivirtex) {
        const vx = protect.virtex(textBody, { level: pr.antivirtexLevel });
        if (vx.hit) {
          if (bolehHapus) await ctx.delete().catch(() => {});
          await peringatan("A N T I - V I R T E X", vx.alasan.join(" · "));
          return;
        }
      }
    }
  }
  const isAfkCmd = /^[!./#]?\s*(afk|away)(\s+.*)?$/i.test(textBody.trim());
  const userAfkTime = Number(userData?.afk?.afkTime || userData?.afk?.time || 0);
  const isActuallyAfk = Boolean(userData?.afk && userAfkTime > 0 && Date.now() - userAfkTime > 5e3);
  if (isActuallyAfk && !isAfkCmd) {
    const afkDuration = formatDuration(Date.now() - userAfkTime);
    const reason = userData.afk.reason || "Tanpa alasan";
    delete userData.afk;
    if (app.db?.user?.[userPhoneJid]) delete app.db.user[userPhoneJid].afk;
    if (app.db?.user?.[ctx.sender]) delete app.db.user[ctx.sender].afk;
    db.write(app.db).catch(() => {});
    await ctx.reply(
      `–  *A F K  -  D O N E*\n\n` +
        `Selamat datang kembali @${senderNumber}! Mode AFK telah dinonaktifkan.\n\n` +
        `┌  ◦  *Reason* : ${reason}\n` +
        `└  ◦  *Duration* : ${afkDuration}`,
      {
        mentions: [userPhoneJid]
      }
    );
  } else if (userData?.afk && userAfkTime <= 0) {
    delete userData.afk;
    if (app.db?.user?.[userPhoneJid]) delete app.db.user[userPhoneJid].afk;
    if (app.db?.user?.[ctx.sender]) delete app.db.user[ctx.sender].afk;
  }
  if (ctx.mentionedJid?.length > 0) {
    for (const jid of ctx.mentionedJid) {
      const phoneJid = await resolveLidFast(
        serialize.decodeJid(jid),
        sock,
        null,
        ctx.participants ?? []
      );
      const targetUser = app.db?.user?.[phoneJid];
      const targetAfkTime = Number(targetUser?.afk?.afkTime || targetUser?.afk?.time || 0);
      if (targetUser?.afk && targetAfkTime > 0 && Date.now() - targetAfkTime > 5e3) {
        const afkDuration = formatDuration(Date.now() - targetAfkTime);
        await ctx.reply(
          `–  *A F K  -  M O D E*\n\n` +
            `Ssstt! Jangan tag @${serialize.extractNum(phoneJid)}, pengguna ini sedang AFK!\n\n` +
            `┌  ◦  *User* : @${serialize.extractNum(phoneJid)}\n` +
            `│  ◦  *Reason* : ${targetUser.afk.reason || "Tanpa alasan"}\n` +
            `└  ◦  *Since* : ${afkDuration} yang lalu`,
          {
            mentions: [phoneJid]
          }
        );
      }
    }
  }
  if (isGroup && protectSet.antilink && !isOwner && !ctx.isAdmin) {
    const linkHit = antilink.match(textBody, groupData);
    if (linkHit) {
      if (ctx.isBotAdmin) {
        await ctx.delete().catch(() => {});
      }
      return ctx.reply(
        `–  *A N T I - L I N K*\n\n` +
          (linkHit.kind === "wa"
            ? `Maaf @${senderNumber}, dilarang membagikan link grup atau channel di grup ini!`
            : linkHit.kind === "all"
              ? `Maaf @${senderNumber}, dilarang membagikan link apa pun di grup ini!`
              : `Maaf @${senderNumber}, link *${linkHit.entry}* dilarang di grup ini!`),
        {
          mentions: [userPhoneJid]
        }
      );
    }
  }
  const validBadwords = Array.isArray(badwordList) ? badwordList : [];
  if (isGroup && protectSet.antitoxic && !isOwner && !ctx.isAdmin && validBadwords.length > 0) {
    const isToxic = validBadwords.some(w => {
      const regex = new RegExp(`\\b${w}\\b`, "i");
      return regex.test(textBody.toLowerCase());
    });
    if (isToxic) {
      if (ctx.isBotAdmin) await ctx.delete().catch(() => {});
      return ctx.reply(
        `–  *A N T I - T O X I C*\n\n` +
          `Harap menjaga tutur kata dan tata krama dalam chat @${senderNumber}!`,
        {
          mentions: [userPhoneJid]
        }
      );
    }
  }
  // mode self: hanya owner (dan akun bot sendiri) yang dilayani; mode public: semua orang
  if (app.config?.self === true && !isOwner) {
    gateNote(
      `${senderNumber} diabaikan: MODE SELF aktif → ketik .mode public (owner) atau matikan "self" di dashboard`
    );
    return;
  }
  let command = null;
  const groupPrefix = isGroup && groupData?.prefix ? [groupData.prefix] : null;
  const prefixConfig = groupPrefix || app.config?.prefix || ["!", ".", "/", "#"];
  let matchedPrefix = null;
  if (prefixConfig instanceof RegExp) {
    matchedPrefix = textBody.match(prefixConfig)?.[0] ?? null;
  } else if (Array.isArray(prefixConfig)) {
    matchedPrefix = prefixConfig.find(p => textBody.startsWith(p)) || null;
  } else if (typeof prefixConfig === "string" && textBody.startsWith(prefixConfig)) {
    matchedPrefix = prefixConfig;
  }
  if (matchedPrefix) {
    const rawWithoutPrefix = textBody.slice(matchedPrefix.length).trim();
    const parts =
      rawWithoutPrefix
        .match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)
        ?.map(p => p.replaceAll(/^["']|["']$/g, "")) ?? [];
    const cmdName = plainCaps(parts[0] ?? "").toLowerCase();
    const findCmd = cmd?.getCommand?.(cmdName);
    if (findCmd) {
      ctx.prefix = matchedPrefix;
      ctx.cmd = cmdName;
      ctx.command = cmdName;
      ctx.args = parts.slice(1);
      ctx.query = rawWithoutPrefix.slice((parts[0] ?? "").length).trim();
      command = findCmd;
    }
  }
  // mode self: akun bot sendiri hanya boleh memicu perintah berprefix (mencegah bot membalas balasannya sendiri)
  const ownPrefixOnly = isFromMe && app.config?.self === true && app.config?.selfbot !== true;
  if (ownPrefixOnly && !matchedPrefix) return;
  if (!command && !ownPrefixOnly && (app.config?.noprefix || !matchedPrefix) && textBody) {
    const parts =
      textBody
        .match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)
        ?.map(p => p.replaceAll(/^["']|["']$/g, "")) ?? [];
    const firstWord = (parts[0] ?? "").toLowerCase();
    const directCmd = cmd?.getCommand?.(firstWord);
    if (directCmd) {
      ctx.prefix = "";
      ctx.cmd = firstWord;
      ctx.command = firstWord;
      ctx.args = parts.slice(1);
      ctx.query = textBody.slice((parts[0] ?? "").length).trim();
      command = directCmd;
    }
  }
  if (!command && textBody) {
    command = cmd?.getCommandByRegex?.(textBody);
    if (command) {
      const parts =
        textBody
          .match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)
          ?.map(p => p.replaceAll(/^["']|["']$/g, "")) ?? [];
      ctx.cmd = command.name || parts[0]?.toLowerCase() || "";
      ctx.command = ctx.cmd;
      ctx.args = parts.slice(1);
      ctx.query = textBody;
    }
  }
  // ── gerbang per-chat & per-user (setelah perintah dikenali) ──
  // chat yang di-banchat/mute: bot diam di sana, kecuali perintah pembuka kunci & ban/unban
  {
    const chatRow = app.db?.group?.[chatId];
    const isLocked = () => chatRow?.bans === true || chatRow?.mute === true;
    if (isLocked() && chatRow?.banTimer?.active) await app.runtime?.banTimerCheck?.(sock, chatId);
    if (isLocked() && !(command && LOCK_EXEMPT.has(String(ctx.cmd || "").toLowerCase()))) {
      if (command)
        gateNote(
          `${ctx.cmd} dari ${senderNumber} diabaikan: chat ini sedang banchat/mute (.unbanchat / .unmute)`
        );
      return;
    }
  }
  if (command && app.config?.maintenance === true && !isOwner) {
    return sendSystem(ctx, "maintenance");
  }
  if (command && userData?.banned === true && !isOwner && !LOCK_EXEMPT.has(String(ctx.cmd))) {
    return sendSystem(ctx, "banned", {
      reason: userData?.banReason || "Melanggar aturan penggunaan bot."
    });
  }
  if (command && !isOwner && isFeatureDisabled(command)) {
    return ctx.reply(
      `–  *F I T U R  M A T I*\n\nFitur *${command.name}* sedang dinonaktifkan oleh owner.`,
      {
        interactiveButtons: [
          `📋 Menu|${ctx.prefix || "."}menu`,
          `👤 Hubungi Owner|${ctx.prefix || "."}owner`
        ]
      }
    );
  }
  // Perintah selalu menang atas hook penelan pesan bila berawalan, atau termasuk perintah pengelolaan.
  // Kata tanpa awalan selain itu (mis. jawaban game yang kebetulan nama perintah) tetap boleh ditangkap game/AI.
  const commandWins =
    Boolean(command) &&
    (Boolean(ctx.prefix) || /^(group|owner|main|tools)$/i.test(command.category ?? ""));
  const beforeHandlers = (cmd?.getBeforeHandlers?.() ?? []).filter(
    h => !(commandWins && h.intercept)
  );
  if (beforeHandlers.length) {
    // SLOW = hook masih bekerja (mis. merender kartu pemenang): hook cadangan tidak boleh menyela
    const SLOW = Symbol("hook-lambat");
    const handled = r => Boolean(r) && r !== SLOW;
    const runHooks = list =>
      Promise.all(
        list.map(({ fn, category }) => {
          const hookCtx = {
            sock,
            ctx,
            msg,
            app,
            cmd,
            command, // perintah yang sudah dikenali handler (null bila pesan bukan perintah)
            db: { data: app.db?.cmd ?? {} },
            isOwner,
            isROwner,
            isPremium
          };
          // gaya baru before({ sock, ctx, msg, ... }); gaya lama before(msg, { ... }) tetap jalan
          return typeof fn === "function"
            ? Promise.race([
                runWithStyle({ category, sender: ctx.sender, name: ctx.pushName }, () =>
                  fn.length >= 2 ? fn(msg, hookCtx) : fn(hookCtx)
                ),
                new Promise(r => setTimeout(() => r(SLOW), 2e3))
              ]).catch(e => {
                console.error(chalk.red("[BEFORE HANDLER ERROR]"), e.message);
                return false;
              })
            : Promise.resolve(false);
        })
      );
    let results = await runHooks(beforeHandlers.filter(h => !h.fallback));
    if (!results.some(Boolean)) results = await runHooks(beforeHandlers.filter(h => h.fallback));
    if (results.some(handled)) return;
  }
  if (!ctx.cmd || !command) return;
  {
    const rl = takeToken(userPhoneJid, isOwner);
    if (!rl.ok) {
      if (rl.notify) await ctx.reply(`Terlalu cepat. Tunggu ±${rl.wait} detik.`).catch(() => {});
      return;
    }
  }
  const spamKey = `${userPhoneJid}_${chatId}_spam`;
  const lastSpamTime = userSpamMap.get(spamKey) || 0;
  const SPAM_WINDOW = 1500;
  if (Date.now() - lastSpamTime < SPAM_WINDOW && !isOwner && !ctx.isEdited) {
    const lastCmd = userSpamMap.get(`${spamKey}_cmd`);
    if (lastCmd === ctx.cmd) return;
  }
  userSpamMap.set(spamKey, Date.now());
  userSpamMap.set(`${spamKey}_cmd`, ctx.cmd);
  const cdTime = (command.cooldown || app.config?.cooldown || 3) * 1e3;
  const userCdKey = `${userPhoneJid}_${chatId}_${command.name || ctx.cmd}`;
  const now = Date.now();
  if (cooldowns.has(userCdKey) && !isOwner && !ctx.isEdited) {
    const expirationTime = cooldowns.get(userCdKey) + cdTime;
    if (now < expirationTime) {
      const timeLeft = ((expirationTime - now) / 1e3).toFixed(1);
      const cooldownText = `Hold on *${timeLeft}s* before using this command again.`;
      try {
        return await ctx.reply(cooldownText);
      } catch {
        return await serialize
          .sendSafe(
            sock,
            chatId,
            {
              text: cooldownText
            },
            {
              quoted: msg
            }
          )
          .catch(() => null);
      }
    }
  }
  cooldowns.set(userCdKey, now);
  const nowDate = new Date();
  const time = nowDate.toLocaleTimeString("id-ID", {
    hour12: false
  });
  const dayName = nowDate.toLocaleDateString("id-ID", { weekday: "long" });
  const userName = String(ctx.pushname || ctx.pushName || "Unknown").slice(0, 18);
  const userText = chalk.white(userName) + chalk.gray(` (${senderNumber})`);
  const chatText = isGroup
    ? chalk.cyan(String(ctx.groupMetadata?.subject || groupData?.subject || "Group").slice(0, 28))
    : chalk.green("Private Chat");
  const commandText = chalk.yellowBright.bold(`${ctx.prefix ?? ""}${ctx.cmd}`);
  // Info tambahan utk kartu log "trending": jenis pesan, panjang teks, pengirim (bot/user), & total pesan —
  // dibungkus badge (label berlatar warna) biar langsung kebaca sekilas. Total pesan PERSISTEN (tersimpan di
  // app.db, bukan cuma penghitung sesi) — global (seluruh bot) & per-user, nambah 1 tiap perintah diproses,
  // ditulis lewat `db.write` yang sudah di-debounce 250ms (aman dipanggil tiap pesan, tidak membebani disk/DB).
  app.db.totalMessages = (Number(app.db.totalMessages) || 0) + 1;
  userData.totalMessages = (Number(userData.totalMessages) || 0) + 1;
  db.write(app.db).catch(() => {});
  const typeLabel = msgTypeLabel(ctx.msgType || ctx.type);
  const bodyLen = String(ctx.text || ctx.body || ctx.query || "").length;
  const fromBot = Boolean(ctx.fromMe);
  console.log(
    cards.CARD_MARK +
      cards.card({
        time: time.replaceAll(".", ":"),
        tag: isGroup ? "GROUP" : "PRIVATE",
        color: isGroup ? "blue" : "magenta",
        rows: [
          {
            ansi: `${ctx.isEdited ? cards.paint("✎ EDIT ", "yellow", "1;") : ""}${cards.paint("➔", "gray")} ${commandText}  ${cards.paint("oleh", "gray")} ${userText}`
          },
          {
            ansi: `${cards.paint("di", "gray")} ${chatText}  ${cards.paint("·", "gray")} ${cards.paint(dayName, "gray")}`
          },
          {
            ansi: `${cards.badge(typeLabel, "cyan")} ${cards.badge(`${bodyLen} karakter`, "gray")} ${cards.badge(fromBot ? "BOT" : "USER", fromBot ? "yellow" : "green")}`
          },
          {
            ansi: `${cards.paint("Total Pesan", "gray")} ${cards.badge(`Global #${app.db.totalMessages}`, "magenta")} ${cards.badge(`User #${userData.totalMessages}`, "blue")}`
          }
        ]
      })
  );
  if (command.owner && !isOwner) {
    return await sendSystem(ctx, "owner");
  }
  if (command.premium && !isPremium) {
    return await sendSystem(ctx, "premium");
  }
  if (command.register && !isOwner) {
    const isRegistered =
      userData?.registered === true || (userData?.name && userData.name !== senderNumber);
    if (!isRegistered) {
      return await sendSystem(ctx, "unreg");
    }
  }
  if (command.group && !isGroup) {
    return await sendSystem(ctx, "group");
  }
  if (command.private && isGroup) {
    return await sendSystem(ctx, "private");
  }
  // Data admin bisa basi (bot baru dijadikan admin) → sebelum menolak, ambil metadata grup segar satu kali (dibatasi 5 dtk/grup).
  if (
    isGroup &&
    ((command.botAdmin && !ctx.isBotAdmin) || (command.admin && !ctx.isAdmin && !isOwner))
  ) {
    await refreshAdmins(sock, ctx, chatId);
  }
  if (command.admin && !ctx.isAdmin && !isOwner) {
    return await sendSystem(ctx, "admin");
  }
  if (command.botAdmin && !ctx.isBotAdmin) {
    return await sendSystem(ctx, "botAdmin");
  }
  if (command.nsfw && isGroup && groupData?.nsfw !== true && !isOwner) {
    return await sendSystem(ctx, "nsfw");
  }
  magic.installMagic(ctx, { sock, app });
  {
    // opsi deklaratif `needs` / `args`: validasi otomatis sebelum execute (gagal validasi tidak memotong limit)
    const problem = magic.checkNeeds(ctx, command);
    if (problem) {
      // pisahkan sebab & contoh: contoh tampil sebagai baris petunjuk, bukan menempel di kalimat galat
      const [cause, ...rest] = String(problem).split("\n");
      const hint = rest
        .join(" ")
        .replace(/^_Contoh:_\s*/i, "")
        .trim();
      return await ctx.usage(hint ? `${cause.trim()}\n\n_Contoh:_ ${hint}` : cause.trim());
    }
  }
  if (command.limit && !isOwner && !isPremium) {
    const userLimit = userData?.limit ?? 0;
    if (userLimit <= 0) {
      return await sendSystem(ctx, "limit");
    }
    userData.limit = userLimit - 1;
    db.write(app.db).catch(() => {});
  }
  if (app.config?.autoRead !== false && msg.key) {
    sock.readMessages([msg.key]).catch(() => {});
  }
  const execFn =
    command.execute ||
    command.run ||
    command.handler ||
    command.default ||
    (typeof command === "function" ? command : null);
  if (!execFn || typeof execFn !== "function") {
    console.error(chalk.redBright(`[EXEC ERROR] Command "${ctx.cmd}" tidak punya handler valid.`));
    return ctx.reply(brand.botMsg("invalid", { cmd: ctx.cmd })).catch(() => null);
  }
  // Auto-inject ke ctx — plugin tidak perlu lagi `import { app } from "../../core/state.js"`,
  // `import db from "../../data/db.js"`, atau `import { simpleQuoted } from "../../lib/quoted.js"` satu-satu.
  // Cukup pakai `ctx.app`, `ctx.dbModule`/`ctx.saveDb()`, `ctx.simpleQuoted()` langsung di execute(). Import
  // manual lama tetap berfungsi (tidak dihapus paksa) — ini cuma jalur akses tambahan yang lebih singkat.
  // (NB: `ctx.db` SUDAH dipakai lama sebagai alias `app.db` / data in-memory — sengaja TIDAK ditimpa di sini
  // supaya plugin lama seperti group-join.js yang baca `ctx.db.group` tidak rusak. Modul persist dipisah namanya.)
  ctx.app = app;
  applyInputFlags(ctx, command);
  applyLinkInput(ctx, command); // ambil 1 tautan dari kalimat untuk plugin ber-masukan tautan
  noteDevice(ctx.key, ctx.chat, ctx.id);
  ctx.raw = msg; // pesan asli (kutipan: pakai `quoted: msg`, mode fake/random dari setquote diterapkan otomatis saat kirim)
  // Pesan standar bot (config.msg): ctx.msg("admin"), ctx.msg("banned", { reason })
  ctx.msg = (key, vars = {}) => sendSystem(ctx, key, vars); // langsung TERKIRIM (teks + tombol in-app)
  ctx.dbModule = db;
  ctx.saveDb = () => db.write(app.db).catch(() => {});
  ctx.simpleQuoted = () => quotedMod.simpleQuoted(ctx) || msg;
  let _presenceTimer = null;
  const _presenceJid = null;
  // Log proses penuh per perintah (mulai → selesai/gagal + durasi), bukan cuma error — bisa dimatikan lewat
  // config.logCommands=false (atau env LOG_COMMANDS=0) kalau dirasa terlalu ramai di grup sibuk.
  const _cmdLogOn =
    (app.config?.log?.process ?? app.config?.logCommands) !== false && RT.logCommands;
  const _cmdT0 = Date.now();
  const _who = (ctx.sender ?? "").split("@")[0] || "?";
  if (_cmdLogOn)
    console.log(`[CMD] ${ctx.cmd} mulai · dari ${_who} di ${ctx.isGroup ? "grup" : "pribadi"}`);
  try {
    // Input terpadu untuk semua perintah: ctx.input (teks, caption, reply, jenis pesan, media).
    // Khusus kategori AI: bila pengguna tidak mengetik prompt, caption media / isi pesan yang di-reply
    // otomatis jadi prompt, jadi gambar bercaption, reply dokumen, lokasi, kontak, dan polling ikut terbaca.
    try {
      ctx.input = buildInput(ctx);
      const typed = String(ctx.query ?? "").trim();
      // pertanyaan + reply teks/caption/lokasi/kontak/polling → isi yang dibalas ikut dikirim sebagai konteks
      const addContext = typed && ctx.input.quotedText && !/(^-|--|\|)/.test(typed);
      if (/^ai$/i.test(String(command?.category ?? "")) && (!typed || addContext)) {
        // dokumen teks (txt, kode, json, csv) dibacakan untuk plugin yang tidak mengunduh media sendiri
        const runner = command.execute || command.run || command.handler;
        const docMime = String(ctx.quoted?.mimetype || ctx.mimetype || "");
        if (ctx.input.mediaKind === "document" && /^text\/|json|javascript|xml|csv/i.test(docMime) && !/download/i.test(String(runner))) {
          const file = await ctx.download?.();
          if (Buffer.isBuffer(file) && file.length <= 200_000)
            ctx.input.prompt = [ctx.input.prompt, `Isi dokumen:\n${file.toString("utf8").slice(0, 20_000)}`].filter(Boolean).join("\n\n");
        }
      }
      if (/^ai$/i.test(String(command?.category ?? "")) && (!typed || addContext) && ctx.input.prompt) {
        ctx.query = ctx.input.prompt;
        ctx.args = ctx.query.split(/\s+/).filter(Boolean);
        ctx.text = ctx.query;
      }
    } catch (e) {
      console.warn("[ai-input] gagal membaca input:", e?.message || e);
    }
    const extra = {
      sock,
      msg,
      ctx,
      app,
      dbModule: db,
      saveDb: ctx.saveDb,
      simpleQuoted: ctx.simpleQuoted,
      args: ctx.args ?? [],
      text: ctx.query ?? "",
      query: ctx.query ?? "",
      command: ctx.cmd,
      prefix: ctx.prefix ?? "",
      isOwner: ctx.isOwner,
      isROwner: ctx.isROwner,
      isPremium: ctx.isPremium,
      isAdmin: ctx.isAdmin,
      isBotAdmin: ctx.isBotAdmin,
      a2ui() {
        return new serialize.A2UI(); // opsi A2UI = { catalogId, version }, bukan socket
      },
      button() {
        return new serialize.Button(sock).setJid(ctx.chat);
      },
      buttonV2() {
        return new serialize.ButtonV2(sock);
      },
      carousel() {
        return new serialize.Carousel(sock);
      },
      aiRich() {
        return new serialize.AIRich(sock);
      },
      poll() {
        return new serialize.Poll(sock);
      },
      album(items, o = {}) {
        return sock.album(ctx.chat, items, { quoted: msg, ...o });
      },
      event() {
        return typeof sock.event === "function" ? sock.event() : null;
      },
      payment() {
        return typeof sock.payment === "function" ? sock.payment() : null;
      },
      order() {
        return typeof sock.order === "function" ? sock.order() : null;
      }
    };
    // info tambahan dari plugin (mis. keluarga endpoint API untuk perintah otomatis).
    // `ctx.meta` punya getter ringkasan; bila suatu saat properti itu read-only, pakai jalur cadangan
    // supaya perintah tidak ikut gagal hanya karena metadata.
    try {
      ctx.meta = command.meta ?? null;
    } catch {
      ctx.commandMeta = command.meta ?? null;
    }
    withUsage(ctx, command);
    const rx = getReactions();
    const autoReact = rx.enabled && rx.auto && command.noReact !== true;
    if (autoReact) ctx.react("wait"); // tanpa await: tidak menunda perintah (mode edit → pesan loading)
    const runOnce = () =>
      runWithStyle(
        {
          category: command.category,
          command: command.name,
          sender: ctx.sender,
          name: ctx.pushName
        },
        () =>
          command.obj
            ? execFn.call(command, { ...ctx, ...extra }) // run({ sock, ctx, msg, reply, args, ... }): semua anggota ctx bisa langsung didestruktur
            : execFn.call(command, sock, ctx, msg, extra)
      );
    // timeout (dtk) per plugin → config.commandTimeout → 5 menit; `retry: n` mengulang otomatis hanya untuk galat jaringan sementara
    await magic.withTimeout(
      () =>
        command.retry ? magic.retry(runOnce, { times: Number(command.retry) || 1 }) : runOnce(),
      command.timeout ?? app.config?.commandTimeout ?? 300,
      `Perintah ${ctx.cmd}`
    );
    app.db.stats ??= {};
    if (typeof app.db.stats[ctx.cmd] !== "object") {
      const oldHits = Number(app.db.stats[ctx.cmd]) || 0;
      app.db.stats[ctx.cmd] = {
        success: oldHits,
        error: 0,
        lastHit: Date.now()
      };
    }
    if (autoReact && !ctx._finalReaction) ctx.react("success");
    else if (ctx._loader) finishLoading(ctx, ctx._finalReaction || "success"); // plugin memulai loading tapi tak menutupnya
    if (ctx._waitMsg) ctx.react(ctx._finalReaction || "success"); // mode teks: tutup/hapus pesan tunggu bila plugin tak menutupnya
    app.db.stats[ctx.cmd].success = (app.db.stats[ctx.cmd].success ?? 0) + 1;
    app.db.stats[ctx.cmd].lastHit = Date.now();
    app.db.totalHits = (app.db.totalHits ?? 0) + 1;
    app.db.totalSuccess = (app.db.totalSuccess ?? 0) + 1;
    if (userData) {
      const multiplier = isPremium ? 2 : 1;
      userData.exp = (userData.exp ?? 0) + (Math.floor(Math.random() * 15) + 5) * multiplier;
      userData.money = (userData.money ?? 0) + (Math.floor(Math.random() * 10) + 2) * multiplier;
      db.write(app.db).catch(() => {});
    }
    if (_cmdLogOn) console.log(`[CMD] ${ctx.cmd} selesai · ${Date.now() - _cmdT0}ms`);
  } catch (err) {
    console.error(chalk.redBright(`[CMD] ${ctx.cmd} gagal · ${Date.now() - _cmdT0}ms`));
    console.error(chalk.redBright(`[COMMAND ERROR : ${ctx.cmd}]`), err);
    app.db.stats ??= {};
    if (typeof app.db.stats[ctx.cmd] !== "object") {
      const oldHits = Number(app.db.stats[ctx.cmd]) || 0;
      app.db.stats[ctx.cmd] = {
        success: oldHits,
        error: 0,
        lastHit: Date.now()
      };
    }
    app.db.stats[ctx.cmd].error = (app.db.stats[ctx.cmd].error ?? 0) + 1;
    app.db.stats[ctx.cmd].lastError = String(err?.message || err).slice(0, 150);
    app.db.stats[ctx.cmd].lastErrorTime = Date.now();
    app.db.totalHits = (app.db.totalHits ?? 0) + 1;
    app.db.totalError = (app.db.totalError ?? 0) + 1;
    db.write(app.db).catch(() => {});
    if (getReactions().auto && ctx._finalReaction !== "error") ctx.react("error");
    else if (ctx._loader) finishLoading(ctx, "error");
    if (ctx._waitMsg) ctx.react("error");
    const raw = String(err?.message || err || "Unknown").replaceAll(new RegExp("```", "g"), "'''");
    const safeMsg = raw.length > 400 ? raw.slice(0, 400) + "..." : raw;
    const fence = "```";
    try {
      return await ctx
        .reply(`${brand.botMsg("error")}\n\n${fence}${safeMsg}${fence}`, {
          interactiveButtons: [
            `🔄 Coba Lagi|${ctx.prefix || "."}${ctx.cmd}${ctx.query ? " " + ctx.query : ""}`.slice(
              0,
              200
            ),
            `👤 Lapor Owner|${ctx.prefix || "."}owner`
          ]
        })
        .catch(() => ctx.reply(`${brand.botMsg("error")}\n\n${fence}${safeMsg}${fence}`));
    } catch {
      return await serialize
        .sendSafe(sock, chatId, {
          text: `Error: ${safeMsg}`
        })
        .catch(() => null);
    }
  } finally {
    if (_presenceTimer) {
      clearTimeout(_presenceTimer);
      _presenceTimer = null;
      if (_presenceJid) sock?.sendPresenceUpdate("paused", _presenceJid).catch(() => {});
    }
  }
  if (userData && groupData?.autolevelup !== false) {
    try {
      userData.level = Number(userData.level) || 1;
      userData.exp = Number(userData.exp) || 0;
      userData.hpMax = Number(userData.hpMax) || 100;
      userData.manaMax = Number(userData.manaMax) || 50;
      userData.atk = Number(userData.atk) || 10;
      userData.def = Number(userData.def) || 5;
      let needed = expNeeded(userData.level);
      let hasLeveledUp = false;
      while (needed > 0 && userData.exp >= needed) {
        hasLeveledUp = true;
        const oldLevel = userData.level;
        userData.exp -= needed;
        userData.level += 1;
        const newLevel = userData.level;
        for (const [k, v] of Object.entries(LEVEL_GAIN)) userData[k] += v;
        userData.hp = userData.hpMax;
        userData.mana = userData.manaMax;
        const quotedMsg =
          typeof quotedMod.metaQuoted === "function"
            ? quotedMod.metaQuoted(ctx)
            : typeof quotedMod.contactQuoted === "function"
              ? quotedMod.contactQuoted(ctx)
              : msg?.key
                ? cleanQuote(msg, chatId, isGroup)
                : undefined;
        const rankName = getRankTitle(newLevel);
        const botName = app.config?.name || "Neoxr Bot";
        const prefix = ctx.prefix || ".";
        const bodyText =
          `🎉 Selamat @${senderNumber}, naik level!\n\n` +
          `*Level* : Lv. ${oldLevel} ➔ *Lv. ${newLevel}*\n` +
          `*Rank* : ${rankName}\n` +
          `*EXP* : +${needed}\n\n` +
          `HP +${LEVEL_GAIN.hpMax} (${userData.hpMax}) • Mana +${LEVEL_GAIN.manaMax} (${userData.manaMax}) • ATK +${LEVEL_GAIN.atk} (${userData.atk}) • DEF +${LEVEL_GAIN.def} (${userData.def})\n\n` +
          `_Pilih aksi di daftar bawah._`;
        const listSections = [
          {
            title: `– MENU RPG (${rankName.toUpperCase()})`,
            rows: [
              {
                title: "👤 Profil Karakter",
                description: "Lihat statistik, tier rank, dan exp kamu",
                id: `${prefix}profile`
              },
              {
                title: "🎒 Buka Inventory",
                description: "Periksa item, senjata, dan armor milikmu",
                id: `${prefix}inv`
              },
              {
                title: "🏆 Leaderboard RPG",
                description: "Cek posisi peringkat pemain di server",
                id: `${prefix}lb`
              }
            ]
          },
          {
            title: "– AKTIVITAS PETUALANGAN",
            rows: [
              {
                title: "🌲 Mulai Adventure",
                description: "Jelajahi dungeon & kumpulkan exp",
                id: `${prefix}adventure`
              },
              {
                title: "🏰 Masuk Dungeon",
                description: "Lawan monster level tinggi dan dapatkan loot",
                id: `${prefix}dungeon`
              }
            ]
          }
        ];
        const buttons = [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: `Pilih Aksi (Lv. ${newLevel})`,
              sections: listSections
            })
          }
        ];
        const userPic = await cachedAvatar(sock, userPhoneJid, null);
        const bannerImageUrl = await cardUrl(
          levelCard({
            avatar: userPic,
            username: userName,
            currentLevel: oldLevel,
            nextLevel: newLevel,
            userData
          })
        );
        // Tombol biasa (bukan a2ui): bodi ikut tema aktif, footer ikut merek, tombol dirapikan oleh tidyButtons
        await sendUiViewOnce(
          sock,
          ctx.id || ctx.chat,
          {
            title: `– ${botName} • Level Up (Lv. ${newLevel})`,
            body: bodyText,
            footer: brand.brandFooter("RPG System"),
            media: bannerImageUrl,
            buttons,
            mentions: [userPhoneJid]
          },
          quotedMsg
        );
        needed = expNeeded(userData.level);
      }
      if (hasLeveledUp) {
        db.write(app.db).catch(() => {});
      }
    } catch (lvlErr) {
      console.error(chalk.red("[RPG LEVEL UP ERROR]"), lvlErr.message);
    }
  }
}
const __test = { refreshAdmins, withUsage };

export { withUsage, onMsg, __test };
