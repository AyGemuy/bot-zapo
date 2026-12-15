import { card, paint, badge, CARD_MARK } from "./cards.js";
import { runWithStyle } from "./style.js";
import { isDisabled as isFeatureDisabled } from "./custom.js";
import { app } from "./state.js";
import { jidNormalizedUser, areJidsSameUser, getAggregateVotesInPollMessage } from "./wa/index.js";
import { getExpNeeded } from "./tools.js";
import { contactQuoted, metaQuoted, simpleQuoted as buildSimpleQuoted } from "../lib/quoted.js";
import { badwordList } from "../lib/badword.js";
import db from "../../data/db.js";
import {
  extractMessageText,
  getBody,
  resolveLidToJid,
  decodeJid,
  extractNum,
  safeSendMessage,
  applyButtonsToBuilder,
  Button,
  ButtonV2,
  Carousel,
  AIRich,
  Poll,
  A2UI
} from "./serialize.js";
const cooldowns = new Map();
// Peta nama tipe pesan mentah (ctx.msgType, mis. "conversation"/"imageMessage") → label ringkas Bahasa Indonesia
// untuk ditampilkan di kartu log. Tidak lengkap sengaja — fallback di bawah mengubah sisanya jadi Title Case.
const MSG_TYPE_LABEL = {
  conversation: "Teks",
  extendedTextMessage: "Teks",
  imageMessage: "Gambar",
  videoMessage: "Video",
  ptvMessage: "Video Bundar",
  stickerMessage: "Stiker",
  audioMessage: "Audio",
  documentMessage: "Dokumen",
  documentWithCaptionMessage: "Dokumen",
  contactMessage: "Kontak",
  contactsArrayMessage: "Kontak",
  locationMessage: "Lokasi",
  liveLocationMessage: "Lokasi Langsung",
  pollCreationMessage: "Poll",
  pollCreationMessageV3: "Poll",
  pollUpdateMessage: "Vote Poll",
  buttonsResponseMessage: "Balasan Tombol",
  listResponseMessage: "Balasan List",
  templateButtonReplyMessage: "Balasan Tombol",
  interactiveResponseMessage: "Balasan Interaktif",
  reactionMessage: "Reaksi",
  albumMessage: "Album",
  protocolMessage: "Sistem",
  groupInviteMessage: "Undangan Grup",
  editedMessage: "Edit Pesan"
};
const msgTypeLabel = raw => {
  const t = String(raw || "").trim();
  if (MSG_TYPE_LABEL[t]) return MSG_TYPE_LABEL[t];
  if (!t) return "Teks";
  const bare = t.replace(/Message$/, "");
  return bare.charAt(0).toUpperCase() + bare.slice(1);
};
app.caches.avatar = app.caches.avatar || new Map();
const AVATAR_CACHE_TTL = 30 * 60 * 1e3;
const withTimeout = (promise, ms = 2e3) => {
  let timer;
  const timeout = new Promise(resolve => {
    timer = setTimeout(() => resolve(null), ms);
  });
  return Promise.race([promise?.catch?.(() => null) ?? Promise.resolve(null), timeout]).finally(
    () => clearTimeout(timer)
  );
};
async function getCachedAvatar(sock, jid, fallback = null) {
  if (!jid) return fallback;
  let clean = decodeJid(jid);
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
      url: url,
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
setInterval(
  () => {
    const now = Date.now();
    for (const [k, v] of cooldowns.entries()) {
      if (now - v > 15 * 60 * 1e3) cooldowns.delete(k);
    }
    for (const [k, v] of userSpamMap.entries()) {
      if (typeof v === "number" && now - v > 5 * 60 * 1e3) userSpamMap.delete(k);
    }
  },
  5 * 60 * 1e3
);
const userSpamMap = new Map();

function sanitizeMentions(list = []) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(Boolean)
    .map(j => decodeJid(String(j).trim()))
    .filter(j => j.endsWith("@s.whatsapp.net") && !j.endsWith("@lid"));
}

function sanitizeQuotedMessage(msg, targetJid, isGroup) {
  if (!msg || !msg.key) return msg;
  let participant = msg.key.participant || msg.participant;
  if (participant && participant.endsWith("@lid")) {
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
      participant: isGroup
        ? participant && !participant.endsWith("@lid")
          ? participant
          : undefined
        : undefined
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

function getRankTitle(level) {
  if (level >= 100) return "🌟 Mythic Overlord";
  if (level >= 75) return "👑 Grandmaster";
  if (level >= 50) return "⚔️ Master";
  if (level >= 35) return "💎 Diamond Hero";
  if (level >= 20) return "🛡️ Platinum Knight";
  if (level >= 10) return "🥉 Gold Warrior";
  if (level >= 5) return "🥈 Silver Adventurer";
  return "🌱 Novice Traveler";
}
async function sendInteractiveViewOnce(
  sock,
  jid,
  { title = "", subtitle = "", body = "", footer = "", media = null, buttons = [], mentions = [] },
  quoted = undefined
) {
  const cleanJid = decodeJid(jid);
  const isGroup = cleanJid.endsWith("@g.us");
  const safeMentions = sanitizeMentions(mentions);
  const botContext = {
    ...app.config?.utils?.contextInfo,
    mentionedJid: safeMentions,
    forwardingScore: 999,
    isForwarded: true
  };
  const safeQuoted = quoted ? sanitizeQuotedMessage(quoted, cleanJid, isGroup) : undefined;
  if (typeof media === "string" && media.startsWith("http")) {
    try {
      const a2ui = new A2UI(sock);
      const imgId = a2ui.raw("Image", {
        url: media,
        fit: "scale-down",
        variant: "mediumFeature"
      });
      const cardId = a2ui.card(
        a2ui.raw("Column", {
          children: [imgId],
          align: "center",
          justify: "center"
        })
      );
      a2ui.root([cardId]);
      const formattedButtons = buttons.map(btn => {
        if (btn.buttonParamsJson) {
          try {
            return {
              name: btn.name || "quick_reply",
              params: JSON.parse(btn.buttonParamsJson)
            };
          } catch (_) {}
        }
        return {
          name: btn.name || "quick_reply",
          params: btn.params || {
            display_text: btn.display_text || "Menu",
            id: btn.id || ".menu"
          }
        };
      });
      return await a2ui.send(sock, cleanJid, {
        bodyText: body || "\0",
        footer: footer || app.config?.footer || "– Wudysoft • Multi-Device",
        buttons: formattedButtons,
        contextInfo: botContext,
        quoted: safeQuoted
      });
    } catch (_) {}
  }
  try {
    const btn = new Button(sock);
    if (body) btn.setBody(body);
    if (footer) btn.setFooter(footer);
    if (title) btn.setTitle(title);
    if (subtitle) btn.setSubtitle(subtitle);
    if (media) btn.setImage(media);
    applyButtonsToBuilder(btn, buttons);
    btn.setContextInfo(botContext);
    return await btn.send(cleanJid, {
      quoted: safeQuoted,
      mentions: safeMentions
    });
  } catch (err) {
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
        return await safeSendMessage(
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
      return await safeSendMessage(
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
    } catch (_) {
      return await safeSendMessage(
        sock,
        cleanJid,
        {
          text: fallbackCaption.replace(/@\d+/g, "")
        },
        {
          quoted: safeQuoted
        }
      ).catch(() => {});
    }
  }
}
async function normalizeLidCtx(ctx, sock = null) {
  const groupPtcp = ctx.participants || [];
  const botLid = sock?.user?.lid ? decodeJid(sock.user.lid) : null;
  const botJid = sock?.user?.id ? jidNormalizedUser(decodeJid(sock.user.id)) : null;
  const [newSender, newChat, newUserPhone] = await Promise.all([
    (async () => {
      if (ctx.sender?.endsWith("@lid")) {
        if (botLid && areJidsSameUser(ctx.sender, botLid)) return botJid;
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
    ctx.senderNumber = extractNum(newUserPhone);
  }
  if (ctx.botId && !ctx.botId.endsWith("@lid")) {
    ctx.botJid = jidNormalizedUser(ctx.botId);
  }
  if (ctx.quoted) {
    const rawBotId = sock?.user?.id || sock?.user?.jid || ctx.botId || "";
    const activeBotJid = rawBotId ? jidNormalizedUser(decodeJid(rawBotId)) : botJid;
    const activeBotLid = sock?.user?.lid ? decodeJid(sock.user.lid) : ctx.botLid || null;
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
          (activeBotLid && quotedParticipant && areJidsSameUser(quotedParticipant, activeBotLid)) ||
          (activeBotJid && quotedParticipant && areJidsSameUser(quotedParticipant, activeBotJid))
        );
        if (isBotMsg || !quotedParticipant || areJidsSameUser(quotedParticipant, ctx.sender)) {
          quotedParticipant = activeBotJid;
          quotedIsFromMe = true;
        } else {
          quotedParticipant = ctx.sender;
          quotedIsFromMe = false;
        }
      }
    } else {
      if (quotedParticipant) {
        if (activeBotLid && areJidsSameUser(quotedParticipant, activeBotLid)) {
          quotedParticipant = activeBotJid;
          quotedIsFromMe = true;
        } else if (activeBotJid && areJidsSameUser(quotedParticipant, activeBotJid)) {
          quotedParticipant = activeBotJid;
          quotedIsFromMe = true;
        } else if (quotedParticipant.endsWith("@lid")) {
          quotedParticipant = await resolveLidFast(quotedParticipant, sock, null, groupPtcp);
          quotedIsFromMe = Boolean(
            activeBotJid && areJidsSameUser(quotedParticipant, activeBotJid)
          );
        }
      } else {
        quotedParticipant = quotedIsFromMe ? activeBotJid : ctx.sender;
      }
    }
    ctx.quoted.sender = quotedParticipant;
    ctx.quoted.senderNumber = extractNum(quotedParticipant);
    ctx.quoted.isFromMe = quotedIsFromMe;
    ctx.quoted.fromMe = quotedIsFromMe;
    ctx.quoted.isBot =
      quotedIsFromMe || Boolean(activeBotJid && areJidsSameUser(quotedParticipant, activeBotJid));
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

function generateLevelUpCard({
  avatar,
  username = "Player",
  currentLevel = 1,
  nextLevel = 2,
  userData = {},
  model
}) {
  try {
    const baseApi = (app.config?.api?.wudysoft || "https://api.wudysoft.com").replace(/\/+$/, "");
    const now = new Date();
    const estDate = `EST. ${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")}`;
    const selectedModel = model ?? Math.floor(Math.random() * 5) + 1;
    const cleanUsername = String(username).replace(/\s+/g, "_").slice(0, 10);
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
  } catch (err) {
    return "https://picsum.photos/seed/cyber/800/400";
  }
}
const LID_TIMEOUT = 2e3;

function _lidToPhone(jid) {
  if (!jid) return null;
  const clean = decodeJid(jid);
  if (!clean.endsWith("@lid")) return clean;
  const lidNum = clean.split("@")[0].split(":")[0];
  const cached = app.caches.lidToPhone?.get(lidNum);
  return cached ? `${cached}@s.whatsapp.net` : null;
}
async function resolveLidFast(jid, sock, alt = null, participants = []) {
  if (!jid) return jid;
  const clean = decodeJid(jid);
  if (!clean.endsWith("@lid")) return clean;
  const cached = _lidToPhone(clean);
  if (cached) return cached;
  if (alt && !alt.endsWith("@lid")) {
    const altClean = decodeJid(alt);
    const num = extractNum(altClean);
    if (num) {
      app.caches.lidToPhone.set(clean.split("@")[0].split(":")[0], num);
      return altClean;
    }
  }
  if (Array.isArray(participants) && participants.length) {
    const lidKey = clean.split("@")[0].split(":")[0];
    for (const p of participants) {
      const pLid = p?.lid ? decodeJid(p.lid) : null;
      const pPhone = p?.phoneNumber || p?.id || p?.jid;
      if (!pLid || !pPhone || pPhone.endsWith("@lid")) continue;
      const pLidKey = pLid.split("@")[0].split(":")[0];
      const pNum = extractNum(pPhone);
      if (pLidKey && pNum) app.caches.lidToPhone.set(pLidKey, pNum);
      if (pLidKey === lidKey && pNum) return decodeJid(pPhone);
    }
  }
  try {
    const resolved = await Promise.race([
      resolveLidToJid(clean, sock, alt, participants),
      new Promise((_, rej) => setTimeout(() => rej(new Error("lid_timeout")), LID_TIMEOUT))
    ]);
    if (resolved && !resolved.endsWith("@lid")) {
      app.caches.lidToPhone.set(clean.split("@")[0].split(":")[0], extractNum(resolved));
      return resolved;
    }
  } catch (_) {}
  return clean;
}
const USAGE_RE = /(usage|cara pakai|penggunaan|contoh|example|format)/i;
/** Balasan "cara pakai" (tanpa tombol sendiri) otomatis diberi tombol: coba contoh + menu. */
export function withUsageButtons(ctx, command) {
  const raw = String(command?.example || "")
    .split("\n")[0]
    .trim();
  if (!raw || typeof ctx.reply !== "function") return;
  const P = ctx.prefix || ".";
  const ex = (/^[^\w\s]/.test(raw) ? raw : P + raw).slice(0, 200);
  const orig = ctx.reply;
  ctx.reply = (text, opts, ...rest) => {
    if (
      typeof text === "string" &&
      text.length < 1200 &&
      USAGE_RE.test(text) &&
      !opts?.interactiveButtons &&
      !opts?.noButtons
    ) {
      opts = { ...(opts || {}), interactiveButtons: [`▶️ Coba Contoh|${ex}`, `📋 Menu|${P}menu`] };
    }
    return orig.call(ctx, text, opts, ...rest);
  };
}
const _adminRefreshAt = new Map();
/** Ambil metadata grup terbaru (abaikan semua cache) lalu hitung ulang ctx.isAdmin/isBotAdmin. */
async function refreshAdminData(sock, ctx, chatId) {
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
export async function UpsertMsgHandle(sock, msg, ctx, { cmd }) {
  if (!ctx || !msg) return;
  app.runtime.loader = cmd;
  app.runtime.loader = cmd;
  app.caches.messages = app.caches.messages || new Map();
  const keyId = msg.key?.id || ctx.key?.id;
  if (keyId) {
    const existingCache = app.caches.messages.get(keyId);
    app.caches.messages.set(keyId, {
      ...(typeof existingCache === "object" && existingCache !== null ? existingCache : {}),
      ...ctx,
      msg: msg,
      rawMessage: msg.message || ctx.rawMessage,
      message: msg.message || ctx.rawMessage,
      sender: ctx.sender || msg.key?.participant || msg.key?.remoteJid,
      chat: ctx.id || ctx.chat || msg.key?.remoteJid,
      text: ctx.text || extractMessageText(msg.message || msg) || "",
      isEdited: Boolean(ctx.isEdited),
      isFromMe: Boolean(msg.key?.fromMe || ctx.isFromMe),
      quoted: ctx.quoted || null,
      timestamp: Date.now()
    });
    if (app.caches.messages.size > 2500) {
      const oldestKey = app.caches.messages.keys().next().value;
      app.caches.messages.delete(oldestKey);
    }
  }
  const rawSender = ctx.sender || msg.key?.participant || msg.key?.remoteJid;
  const rawSenderAlt = msg.key?.participantAlt || msg.key?.remoteJidAlt || ctx.senderAlt;
  let sender = await resolveLidFast(decodeJid(rawSender), sock, rawSenderAlt);
  const senderAlt = rawSenderAlt ? decodeJid(rawSenderAlt) : null;
  const rawChatId = decodeJid(ctx.id || ctx.chat || msg.key?.remoteJid);
  const isGroup = rawChatId?.endsWith("@g.us") || Boolean(ctx.group || ctx.isGroup);
  if (!sender || sender === "status@broadcast" || sender.endsWith("@newsletter")) return;
  const userPhoneJid = !sender.endsWith("@lid")
    ? sender
    : senderAlt && !senderAlt.endsWith("@lid")
      ? senderAlt
      : sender;
  const senderNumber = extractNum(userPhoneJid);
  if (isGroup && msg.key) {
    if (msg.key.participant && msg.key.participant.endsWith("@lid")) {
      msg.key.participant = userPhoneJid;
    }
    delete msg.key.participantAlt;
    delete msg.key.remoteJidAlt;
  }
  let chatId = isGroup
    ? rawChatId
    : userPhoneJid && !userPhoneJid.endsWith("@lid")
      ? userPhoneJid
      : sender;
  const msgId = String(keyId || msg.key?.id || ctx.key?.id || "");
  const isFromMe = Boolean(msg.key?.fromMe || ctx.isFromMe);
  const botId = decodeJid(sock.user?.id || sock.user?.jid || "");
  const botLid = sock.user?.lid ? decodeJid(sock.user.lid) : null;
  const botJid = jidNormalizedUser(botId || "");
  const isBotMyself = Boolean(
    isFromMe ||
    areJidsSameUser(sender, botJid) ||
    (botLid && areJidsSameUser(sender, botLid)) ||
    (senderAlt && areJidsSameUser(senderAlt, botJid)) ||
    (senderAlt && botLid && areJidsSameUser(senderAlt, botLid))
  );
  const rawOwners = [
    ...(Array.isArray(app.config?.owner) ? app.config.owner.flat(Infinity) : [app.config?.owner]),
    app.config?.author?.number
  ].filter(Boolean);
  const ownerNumbers = new Set();
  const ownerJids = new Set();
  for (const o of rawOwners) {
    const num = String(o).replace(/\D/g, "");
    if (num.length >= 6) {
      ownerNumbers.add(num);
      ownerJids.add(`${num}@s.whatsapp.net`);
    }
  }
  const checkIsOwner = (candidates = []) => {
    return candidates.filter(Boolean).some(cand => {
      const cleanCand = decodeJid(cand);
      const candNum = extractNum(cleanCand);
      return (
        ownerJids.has(cleanCand) ||
        ownerNumbers.has(candNum) ||
        ownerJids.has(jidNormalizedUser(cleanCand))
      );
    });
  };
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
  let isOwner = isOwnerJid || (isFromMe && app.config?.selfbot === true) || ctx.isOwner === true;
  let isROwner = isOwnerJid || (isFromMe && app.config?.selfbot === true) || ctx.isROwner === true;
  const isForeignBot = Boolean(
    ctx.isForeignBot ||
    (msgId &&
      (msgId.startsWith("BAE5") ||
        msgId.startsWith("B1E") ||
        msgId.startsWith("XYZ0") ||
        (msgId.startsWith("3EB0") && msgId.length >= 22 && !isOwner && !isBotMyself)))
  );
  const isRealUserDevice = Boolean(
    !isForeignBot &&
    (/^3A.{18}$/.test(msgId) ||
      /^([0-9A-F]{21}|[0-9A-F]{32})$/i.test(msgId) ||
      /^(3EB0.{16}|3EB0.{18})$/.test(msgId))
  );
  app.runtime.jidPool = app.runtime.jidPool || new Set();
  const cleanTargetJid = decodeJid(userPhoneJid);
  const targetUserDb = app.db?.user?.[cleanTargetJid];
  if (isOwner || isBotMyself || isRealUserDevice) {
    if (app.runtime.jidPool.has(cleanTargetJid) || app.runtime.jidPool.has(decodeJid(sender))) {
      app.runtime.jidPool.delete(cleanTargetJid);
      app.runtime.jidPool.delete(decodeJid(sender));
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
      app.runtime.jidPool.has(decodeJid(sender)) ||
      app.runtime.jidPool.has(cleanTargetJid))
  );
  const isBot = isBotMyself || isExternalBot;
  const autoEnsureUserDb = (jid, name) => {
    if (!jid) return null;
    const clean = decodeJid(jid);
    db.ensureUser?.(clean, name);
    if (!app.db) app.db = {};
    if (!app.db.user) app.db.user = {};
    if (!app.db.user[clean]) app.db.user[clean] = {};
    const u = app.db.user[clean];
    if (typeof u.chatCount !== "object" || !u.chatCount) u.chatCount = {};
    if (typeof u.exp !== "number") u.exp = 0;
    if (typeof u.money !== "number") u.money = 1e3;
    if (typeof u.level !== "number") u.level = 1;
    if (typeof u.limit !== "number")
      u.limit = app.config?.limit?.free || app.config?.defaultLimit || 20;
    if (typeof u.registered !== "boolean") u.registered = false;
    if (!u.name) u.name = name || extractNum(clean);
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
  };
  let groupData = null;
  if (isGroup && chatId) {
    try {
      db.ensureGroup?.(chatId);
      groupData = app.db?.group?.[chatId] || null;
      const targetChatJid = isBotMyself ? botJid : userPhoneJid;
      const targetName = isBotMyself ? app.config?.name || "Bot" : rawSenderName || senderNumber;
      const uDb = autoEnsureUserDb(targetChatJid, targetName);
      if (uDb) {
        uDb.chatCount[chatId] = (uDb.chatCount[chatId] || 0) + 1;
      }
    } catch (_) {}
  }
  if (isBotMyself && !app.config?.selfbot) return;
  const rawSenderName = String(ctx.pushname || ctx.pushName || "");
  const userData = autoEnsureUserDb(userPhoneJid, rawSenderName || senderNumber);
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
        ctx.participants = cachedMeta.participants || [];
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
        isOwner =
          isOwnerJid ||
          (isFromMe && app.config?.selfbot === true) ||
          ctx.isOwner ||
          userData?.ownerAcces === true;
        isROwner = isOwnerJid || (isFromMe && app.config?.selfbot === true) || ctx.isROwner;
        isPremium = Boolean(userData?.premium?.status || isOwner);
        ctx.isOwner = isOwner;
        ctx.isROwner = isROwner;
        ctx.isPremium = isPremium;
      }
    } catch (grpErr) {
      console.error(paint(`[GROUP SYNC WARNING] ${chatId}:`, "yellow"), grpErr?.message || grpErr);
    }
  }
  await normalizeLidCtx(ctx, sock);
  let textBody = "";
  if (msg.pollUpdates || ctx.pollUpdates || msg.update?.pollUpdates) {
    const pUpdates = msg.pollUpdates || ctx.pollUpdates || msg.update?.pollUpdates;
    if (Array.isArray(pUpdates) && pUpdates.length > 0) {
      const pollCreation = ctx.quoted?.message || ctx.quoted?.rawMessage;
      if (pollCreation) {
        const userJid = sock?.user?.lid
          ? jidNormalizedUser(sock.user.lid)
          : jidNormalizedUser(sock?.user?.id || "");
        const aggregate = getAggregateVotesInPollMessage(
          {
            message: pollCreation,
            pollUpdates: pUpdates
          },
          userJid
        );
        const chosen = aggregate.find(opt => opt.voters?.some(v => areJidsSameUser(v, ctx.sender)));
        if (chosen?.name) textBody = chosen.name;
      }
    }
  }
  if (!textBody) {
    textBody = (
      ctx.selectedId ||
      ctx.selectedRowId ||
      (typeof ctx.text === "string" && ctx.text.trim()) ||
      getBody(ctx.rawMessage || msg?.message || msg) ||
      ""
    ).trim();
  }
  ctx.text = textBody;
  ctx.body = textBody;
  const isAntiBotActive = isGroup && (app.config?.antiBot === true || groupData?.antibot === true);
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
    await sendInteractiveViewOnce(sock, chatId, {
      title: "–  A N T I - B O T",
      subtitle: "Aktivitas Bot Terdeteksi",
      body: antiBotNotice,
      footer: app.config?.name || "Wudysoft",
      buttons: buttons,
      mentions: [userPhoneJid]
    });
    return;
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
      let phoneJid = await resolveLidFast(decodeJid(jid), sock, null, ctx.participants || []);
      const targetUser = app.db?.user?.[phoneJid];
      const targetAfkTime = Number(targetUser?.afk?.afkTime || targetUser?.afk?.time || 0);
      if (targetUser?.afk && targetAfkTime > 0 && Date.now() - targetAfkTime > 5e3) {
        const afkDuration = formatDuration(Date.now() - targetAfkTime);
        await ctx.reply(
          `–  *A F K  -  M O D E*\n\n` +
            `Ssstt! Jangan tag @${extractNum(phoneJid)}, pengguna ini sedang AFK!\n\n` +
            `┌  ◦  *User* : @${extractNum(phoneJid)}\n` +
            `│  ◦  *Reason* : ${targetUser.afk.reason || "Tanpa alasan"}\n` +
            `└  ◦  *Since* : ${afkDuration} yang lalu`,
          {
            mentions: [phoneJid]
          }
        );
      }
    }
  }
  if (isGroup && groupData?.antilink && !isOwner && !ctx.isAdmin) {
    const linkRegex =
      /(https?:\/\/)?(chat\.whatsapp\.com\/[0-9A-Za-z]{20,24}|whatsapp\.com\/channel\/[0-9A-Za-z]{20,24})/i;
    if (linkRegex.test(textBody)) {
      if (ctx.isBotAdmin) {
        await ctx.delete().catch(() => {});
      }
      return ctx.reply(
        `–  *A N T I - L I N K*\n\n` +
          `Maaf @${senderNumber}, dilarang membagikan link grup atau channel di grup ini!`,
        {
          mentions: [userPhoneJid]
        }
      );
    }
  }
  const validBadwords = Array.isArray(badwordList) ? badwordList : [];
  if (isGroup && groupData?.antitoxic && !isOwner && !ctx.isAdmin && validBadwords.length > 0) {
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
  if (isGroup && groupData?.bans === true && !isOwner && !ctx.isAdmin) return;
  if (isGroup && groupData?.mute === true && !isOwner && !ctx.isAdmin) return;
  if (app.config?.self === true && !isOwner) return;
  if (app.config?.maintenance === true && !isOwner) {
    return ctx.reply(
      `–  *M A I N T E N A N C E*\n\nSistem sedang dalam tahap pemeliharaan. Silakan coba kembali beberapa saat lagi.`
    );
  }
  if (userData?.banned === true && !isOwner) {
    return ctx.reply(
      `–  *B A N N E D*\n\n` +
        `Akses kamu telah ditangguhkan!\n\n` +
        `┌  ◦  *Reason* : ${userData?.banReason || "Melanggar terms of service bot."}\n` +
        `└  ◦  *Contact* : Hubungi owner untuk banding.`
    );
  }
  let command = null;
  const groupPrefix = isGroup && groupData?.prefix ? [groupData.prefix] : null;
  const prefixConfig = groupPrefix || app.config?.prefix || ["!", ".", "/", "#"];
  let matchedPrefix = null;
  if (prefixConfig instanceof RegExp) {
    matchedPrefix = textBody.match(prefixConfig)?.[0] || null;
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
        ?.map(p => p.replace(/^["']|["']$/g, "")) || [];
    const cmdName = (parts[0] || "").toLowerCase();
    const findCmd = cmd?.getCommand?.(cmdName);
    if (findCmd) {
      ctx.prefix = matchedPrefix;
      ctx.cmd = cmdName;
      ctx.command = cmdName;
      ctx.args = parts.slice(1);
      ctx.query = rawWithoutPrefix.slice((parts[0] || "").length).trim();
      command = findCmd;
    }
  }
  if (!command && (app.config?.noprefix || !matchedPrefix) && textBody) {
    const parts =
      textBody.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)?.map(p => p.replace(/^["']|["']$/g, "")) ||
      [];
    const firstWord = (parts[0] || "").toLowerCase();
    const directCmd = cmd?.getCommand?.(firstWord);
    if (directCmd) {
      ctx.prefix = "";
      ctx.cmd = firstWord;
      ctx.command = firstWord;
      ctx.args = parts.slice(1);
      ctx.query = textBody.slice((parts[0] || "").length).trim();
      command = directCmd;
    }
  }
  if (!command && textBody) {
    command = cmd?.getCommandByRegex?.(textBody);
    if (command) {
      const parts =
        textBody.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)?.map(p => p.replace(/^["']|["']$/g, "")) ||
        [];
      ctx.cmd = command.name || parts[0]?.toLowerCase() || "";
      ctx.command = ctx.cmd;
      ctx.args = parts.slice(1);
      ctx.query = textBody;
    }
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
  const beforeHandlers = cmd?.getBeforeHandlers?.() || [];
  if (beforeHandlers.length) {
    const results = await Promise.all(
      beforeHandlers.map(({ fn }) =>
        typeof fn === "function"
          ? Promise.race([
              fn(msg, {
                sock: sock,
                ctx: ctx,
                cmd: cmd,
                db: {
                  data: app.db?.cmd || {}
                },
                isOwner: isOwner,
                isROwner: isROwner,
                isPremium: isPremium
              }),
              new Promise(r => setTimeout(() => r(false), 2e3))
            ]).catch(e => {
              console.error(paint("[BEFORE HANDLER ERROR]", "red", "1"), e.message);
              return false;
            })
          : Promise.resolve(false)
      )
    );
    if (results.some(Boolean)) return;
  }
  if (!ctx.cmd || !command) return;
  const spamKey = `${userPhoneJid}_${chatId}_spam`;
  const lastSpamTime = userSpamMap.get(spamKey) || 0;
  const SPAM_WINDOW = 1500;
  if (Date.now() - lastSpamTime < SPAM_WINDOW && !isOwner) {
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
      } catch (_) {
        return await safeSendMessage(
          sock,
          chatId,
          {
            text: cooldownText
          },
          {
            quoted: msg
          }
        ).catch(() => null);
      }
    }
  }
  cooldowns.set(userCdKey, now);
  setTimeout(() => cooldowns.delete(userCdKey), cdTime);
  const nowDate = new Date();
  const time = nowDate.toLocaleTimeString("id-ID", {
    hour12: false
  });
  const dayName = nowDate.toLocaleDateString("id-ID", { weekday: "long" });
  const userName = String(ctx.pushname || ctx.pushName || "Unknown").slice(0, 18);
  // Isi kartu dulu pakai chalk.* statis (tidak ikut tema), sementara BORDER kartu (dari card()) sudah ikut
  // tema aktif — hasilnya 1 kartu bisa kelihatan "2 tema beda" sekaligus. Diseragamkan pakai paint() (sama
  // sumber warna dgn border) supaya seluruh isi kartu konsisten ikut tema konsol yang dipilih di dashboard.
  const userText = paint(userName, "white") + paint(` (${senderNumber})`, "gray");
  const chatText = isGroup
    ? paint(
        String(ctx.groupMetadata?.subject || groupData?.subject || "Group").slice(0, 28),
        "cyan"
      )
    : paint("Private Chat", "green");
  const commandText = paint(`${ctx.prefix || ""}${ctx.cmd}`, "yellow", "1");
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
    CARD_MARK +
      card({
        time: time.replace(/\./g, ":"),
        tag: isGroup ? "GROUP" : "PRIVATE",
        color: isGroup ? "blue" : "magenta",
        rows: [
          {
            ansi: `${ctx.isEdited ? paint("✎ EDIT ", "yellow", "1;") : ""}${paint("➔", "gray")} ${commandText}  ${paint("oleh", "gray")} ${userText}`
          },
          {
            ansi: `${paint("di", "gray")} ${chatText}  ${paint("·", "gray")} ${paint(dayName, "gray")}`
          },
          {
            ansi: `${badge(typeLabel, "cyan")} ${badge(`${bodyLen} karakter`, "gray")} ${badge(fromBot ? "BOT" : "USER", fromBot ? "yellow" : "green")}`
          },
          {
            ansi: `${paint("Total Pesan", "gray")} ${badge(`Global #${app.db.totalMessages}`, "magenta")} ${badge(`User #${userData.totalMessages}`, "blue")}`
          }
        ]
      })
  );
  const msgs = app.config?.msg || {};
  // Tombol kontekstual per alasan penolakan (menggantikan tombol "inapp_signup" yang tidak berguna).
  const P = ctx.prefix || ".";
  const again = `${P}${ctx.cmd}${ctx.query ? " " + ctx.query : ""}`.slice(0, 200);
  const MENU = `📋 Menu|${P}menu`;
  const BTN = {
    "OWNER ONLY": [MENU],
    "PREMIUM ONLY": [`👤 Hubungi Owner|${P}owner`, MENU],
    UNREGISTERED: [`📝 Daftar|${P}register`, MENU],
    "GROUP ONLY": [MENU],
    "PRIVATE ONLY": [MENU],
    "ADMIN ONLY": [MENU],
    "BOT NOT ADMIN": [`🔄 Cek Ulang|${again}`, MENU],
    "NSFW RESTRICTION": [MENU],
    "LIMIT EXCEEDED": [`📊 Cek Limit|${P}limit`, `👤 Hubungi Owner|${P}owner`]
  };
  const replyInApp = async (text, title = "A C C E S S  D E N I E D") => {
    const footerText = app.config?.footer || app.config?.watermark || "– Wudysoft • Multi-Device";
    try {
      return await ctx.reply(text, {
        title: title,
        footer: footerText,
        interactiveButtons: BTN[title] || [MENU],
        mentions: [ctx.sender]
      });
    } catch (_) {
      const fallback = `–  *${title}*\n\n${text.replace(/^–\s+\*[^*]+\*\s*/, "").trim()}\n\n_${footerText}_`;
      try {
        return await safeSendMessage(
          sock,
          ctx.chat || ctx.id,
          {
            text: fallback,
            mentions: sanitizeMentions([ctx.sender])
          },
          {
            quoted: msg
          }
        ).catch(() => null);
      } catch (_) {
        return null;
      }
    }
  };
  if (command.owner && !isOwner) {
    return await replyInApp(
      msgs.owner || `–  *A C C E S S  D E N I E D*\n\nPerintah ini khusus untuk *Owner Bot*.`,
      "OWNER ONLY"
    );
  }
  if (command.premium && !isPremium) {
    return await replyInApp(
      msgs.premium || `–  *P R E M I U M  O N L Y*\n\nFitur ini dikhususkan untuk user *Premium*.`,
      "PREMIUM ONLY"
    );
  }
  if (command.register && !isOwner) {
    const isRegistered =
      userData?.registered === true || (userData?.name && userData.name !== senderNumber);
    if (!isRegistered) {
      return await replyInApp(
        msgs.unreg ||
          `–  *U N R E G I S T E R E D*\n\nKamu belum terdaftar di database!\nKetik *${ctx.prefix || "."}register <nama>* untuk mendaftar.`,
        "REGISTRATION"
      );
    }
  }
  if (command.group && !isGroup) {
    return await replyInApp(
      msgs.group || `–  *G R O U P  O N L Y*\n\nPerintah ini hanya dapat digunakan di dalam grup.`,
      "GROUP ONLY"
    );
  }
  if (command.private && isGroup) {
    return await replyInApp(
      msgs.private ||
        `–  *P R I V A T E  C H A T*\n\nPerintah ini hanya dapat digunakan di private chat.`,
      "PRIVATE ONLY"
    );
  }
  // Data admin bisa basi (bot baru dijadikan admin) → sebelum menolak, ambil metadata grup segar satu kali (dibatasi 5 dtk/grup).
  if (
    isGroup &&
    ((command.botAdmin && !ctx.isBotAdmin) || (command.admin && !ctx.isAdmin && !isOwner))
  ) {
    await refreshAdminData(sock, ctx, chatId);
  }
  if (command.admin && !ctx.isAdmin && !isOwner) {
    return await replyInApp(
      msgs.admin ||
        `–  *A D M I N  O N L Y*\n\nPerintah ini hanya dapat dijalankan oleh Admin Grup.`,
      "ADMIN ONLY"
    );
  }
  if (command.botAdmin && !ctx.isBotAdmin) {
    return await replyInApp(
      msgs.botAdmin ||
        `–  *B O T  N O T  A D M I N*\n\nJadikan bot sebagai admin untuk menggunakan fitur ini.`,
      "BOT NOT ADMIN"
    );
  }
  if (command.nsfw && isGroup && groupData?.nsfw !== true && !isOwner) {
    return await replyInApp(
      `–  *N S F W  D I S A B L E D*\n\nMode NSFW (+18) dinonaktifkan di grup ini.`,
      "NSFW RESTRICTION"
    );
  }
  if (command.limit && !isOwner && !isPremium) {
    const userLimit = userData?.limit ?? 0;
    if (userLimit <= 0) {
      return await replyInApp(
        msgs.limit ||
          `–  *O U T  O F  L I M I T*\n\nLimit harian kamu telah habis. Limit akan di-reset setiap pukul 00.00 WIB.`,
        "LIMIT EXCEEDED"
      );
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
    console.error(
      paint(`[EXEC ERROR] Command "${ctx.cmd}" tidak punya handler valid.`, "red", "1")
    );
    return ctx.reply(`–  *E R R O R*\n\nPlugin *${ctx.cmd}* tidak valid.`).catch(() => null);
  }
  // Auto-inject ke ctx — plugin tidak perlu lagi `import { app } from "../../core/state.js"`,
  // `import db from "../../../data/db.js"`, atau `import { simpleQuoted } from "../../lib/quoted.js"` satu-satu.
  // Cukup pakai `ctx.app`, `ctx.dbModule`/`ctx.saveDb()`, `ctx.simpleQuoted()` langsung di execute(). Import
  // manual lama tetap berfungsi (tidak dihapus paksa) — ini cuma jalur akses tambahan yang lebih singkat.
  // (NB: `ctx.db` SUDAH dipakai lama sebagai alias `app.db` / data in-memory — sengaja TIDAK ditimpa di sini
  // supaya plugin lama seperti group-join.js yang baca `ctx.db.group` tidak rusak. Modul persist dipisah namanya.)
  ctx.app = app;
  ctx.dbModule = db;
  ctx.saveDb = () => db.write(app.db).catch(() => {});
  ctx.simpleQuoted = () => buildSimpleQuoted(ctx) || msg;
  let _presenceTimer = null;
  let _presenceJid = null;
  // Log proses penuh per perintah (mulai → selesai/gagal + durasi), bukan cuma error — bisa dimatikan lewat
  // config.logCommands=false (atau env LOG_COMMANDS=0) kalau dirasa terlalu ramai di grup sibuk.
  const _cmdLogOn = app.config?.logCommands !== false && process.env.LOG_COMMANDS !== "0";
  const _cmdT0 = Date.now();
  const _who = (ctx.sender || "").split("@")[0] || "?";
  // Dulu baris ini plain (tanpa warna) sementara kartu log di atasnya ikut tema konsol aktif — kelihatan
  // "beda tema" padahal satu kejadian yang sama. Sekarang dipakaikan `paint()` (sama seperti isi kartu) biar
  // tema konsisten dari atas sampai bawah, ikut tema yang dipilih di dashboard (Appearance → Tema Konsol).
  if (_cmdLogOn)
    console.log(
      `${paint("[CMD]", "cyan")} ${ctx.cmd} ${paint("mulai", "gray")} · dari ${_who} di ${ctx.isGroup ? "grup" : "pribadi"}`
    );
  try {
    const extra = {
      sock: sock,
      msg: msg,
      ctx: ctx,
      app: app,
      dbModule: db,
      saveDb: ctx.saveDb,
      simpleQuoted: ctx.simpleQuoted,
      args: ctx.args || [],
      text: ctx.query || "",
      query: ctx.query || "",
      command: ctx.cmd,
      prefix: ctx.prefix || "",
      isOwner: ctx.isOwner,
      isROwner: ctx.isROwner,
      isPremium: ctx.isPremium,
      isAdmin: ctx.isAdmin,
      isBotAdmin: ctx.isBotAdmin,
      a2ui: () => new A2UI(sock),
      button: () => new Button(sock).setJid(ctx.chat),
      buttonV2: () => new ButtonV2(sock),
      carousel: () => new Carousel(sock),
      aiRich: () => new AIRich(sock),
      poll: () => new Poll(sock),
      album: () => (typeof sock.album === "function" ? sock.album() : null),
      event: () => (typeof sock.event === "function" ? sock.event() : null),
      payment: () => (typeof sock.payment === "function" ? sock.payment() : null),
      order: () => (typeof sock.order === "function" ? sock.order() : null)
    };
    withUsageButtons(ctx, command);
    await runWithStyle({ category: command.category, command: command.name }, () =>
      execFn.call(command, sock, ctx, msg, extra)
    );
    app.db.stats = app.db.stats || {};
    if (typeof app.db.stats[ctx.cmd] !== "object") {
      const oldHits = Number(app.db.stats[ctx.cmd]) || 0;
      app.db.stats[ctx.cmd] = {
        success: oldHits,
        error: 0,
        lastHit: Date.now()
      };
    }
    app.db.stats[ctx.cmd].success = (app.db.stats[ctx.cmd].success || 0) + 1;
    app.db.stats[ctx.cmd].lastHit = Date.now();
    app.db.totalHits = (app.db.totalHits || 0) + 1;
    app.db.totalSuccess = (app.db.totalSuccess || 0) + 1;
    if (userData) {
      const multiplier = isPremium ? 2 : 1;
      userData.exp = (userData.exp || 0) + (Math.floor(Math.random() * 15) + 5) * multiplier;
      userData.money = (userData.money || 0) + (Math.floor(Math.random() * 10) + 2) * multiplier;
      db.write(app.db).catch(() => {});
    }
    if (_cmdLogOn)
      console.log(
        `${paint("[CMD]", "cyan")} ${ctx.cmd} ${paint("selesai", "green")} · ${Date.now() - _cmdT0}ms`
      );
  } catch (err) {
    console.error(
      `${paint("[CMD]", "cyan")} ${ctx.cmd} ${paint("gagal", "red", "1")} · ${Date.now() - _cmdT0}ms`
    );
    console.error(paint(`[COMMAND ERROR : ${ctx.cmd}]`, "red", "1"), err);
    app.db.stats = app.db.stats || {};
    if (typeof app.db.stats[ctx.cmd] !== "object") {
      const oldHits = Number(app.db.stats[ctx.cmd]) || 0;
      app.db.stats[ctx.cmd] = {
        success: oldHits,
        error: 0,
        lastHit: Date.now()
      };
    }
    app.db.stats[ctx.cmd].error = (app.db.stats[ctx.cmd].error || 0) + 1;
    app.db.stats[ctx.cmd].lastError = String(err?.message || err).slice(0, 150);
    app.db.stats[ctx.cmd].lastErrorTime = Date.now();
    app.db.totalHits = (app.db.totalHits || 0) + 1;
    app.db.totalError = (app.db.totalError || 0) + 1;
    db.write(app.db).catch(() => {});
    const raw = String(err?.message || err || "Unknown").replace(new RegExp("```", "g"), "'''");
    const safeMsg = raw.length > 400 ? raw.slice(0, 400) + "..." : raw;
    const fence = "```";
    try {
      return await ctx
        .reply(`–  *E R R O R*\n\n${fence}${safeMsg}${fence}`, {
          interactiveButtons: [
            `🔄 Coba Lagi|${ctx.prefix || "."}${ctx.cmd}${ctx.query ? " " + ctx.query : ""}`.slice(
              0,
              200
            ),
            `👤 Lapor Owner|${ctx.prefix || "."}owner`
          ]
        })
        .catch(() => ctx.reply(`–  *E R R O R*\n\n${fence}${safeMsg}${fence}`));
    } catch (_) {
      return await safeSendMessage(sock, chatId, {
        text: `Error: ${safeMsg}`
      }).catch(() => null);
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
      let needed = typeof getExpNeeded === "function" ? getExpNeeded(userData.level) : 1e3;
      let hasLeveledUp = false;
      while (needed > 0 && userData.exp >= needed) {
        hasLeveledUp = true;
        const oldLevel = userData.level;
        userData.exp -= needed;
        userData.level += 1;
        const newLevel = userData.level;
        userData.hpMax += 20;
        userData.manaMax += 10;
        userData.atk += 3;
        userData.def += 2;
        userData.hp = userData.hpMax;
        userData.mana = userData.manaMax;
        const quotedMsg =
          typeof metaQuoted === "function"
            ? metaQuoted(ctx)
            : typeof contactQuoted === "function"
              ? contactQuoted(ctx)
              : msg?.key
                ? sanitizeQuotedMessage(msg, chatId, isGroup)
                : undefined;
        const rankName = getRankTitle(newLevel);
        const botName = app.config?.name || "Neoxr Bot";
        const prefix = ctx.prefix || ".";
        const bodyText =
          `“ Selamat kepada @${senderNumber}, level karakter kamu berhasil meningkat! ”\n\n` +
          `┌  ◦  *User* : @${senderNumber}\n` +
          `│  ◦  *Level* : Lv. ${oldLevel} ➔ *Lv. ${newLevel}*\n` +
          `│  ◦  *Role/Rank* : \`${rankName}\`\n` +
          `└  ◦  *Progress* : +${needed} EXP\n\n` +
          `–  *A T T R I B U T E S*\n\n` +
          `┌  ◦  *Max HP* : +20 (${userData.hpMax})\n` +
          `│  ◦  *Max Mana* : +10 (${userData.manaMax})\n` +
          `│  ◦  *Attack* : +3 (${userData.atk})\n` +
          `└  ◦  *Defense* : +2 (${userData.def})\n\n` +
          `_Gunakan tombol di bawah untuk memeriksa profil status atau petualangan kamu._`;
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
              title: `📂 DAFTAR AKSI (LV. ${newLevel})`,
              sections: listSections
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "👤 Profile",
              id: `${prefix}profile`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🎒 Inventory",
              id: `${prefix}inv`
            })
          }
        ];
        const userPic = await getCachedAvatar(sock, userPhoneJid, null);
        const bannerImageUrl = generateLevelUpCard({
          avatar: userPic,
          username: userName,
          currentLevel: oldLevel,
          nextLevel: newLevel,
          userData: userData
        });
        const a2ui = new A2UI(sock);
        const imgId = a2ui.raw("Image", {
          url: bannerImageUrl,
          fit: "scale-down",
          variant: "mediumFeature"
        });
        const centeredCard = a2ui.card(
          a2ui.raw("Column", {
            children: [imgId],
            align: "center",
            justify: "center"
          })
        );
        a2ui.root([centeredCard]);
        const a2uiButtons = [
          {
            name: "single_select",
            params: {
              title: `📂 DAFTAR AKSI (LV. ${newLevel})`,
              sections: listSections
            }
          },
          {
            name: "quick_reply",
            params: {
              display_text: "👤 Profile",
              id: `${prefix}profile`
            }
          }
        ];
        try {
          await a2ui.send(sock, ctx.id || ctx.chat, {
            bodyText: "\0",
            footer: bodyText,
            buttons: a2uiButtons,
            contextInfo: {
              ...app.config?.utils?.contextInfo,
              forwardingScore: 999,
              isForwarded: true,
              mentionedJid: sanitizeMentions([userPhoneJid])
            },
            quoted: quotedMsg
          });
        } catch (_) {
          await sendInteractiveViewOnce(
            sock,
            ctx.id || ctx.chat,
            {
              title: `– ${botName} • Level Up (Lv. ${newLevel})`,
              body: bodyText,
              footer: `${botName} • RPG System`,
              media: bannerImageUrl,
              buttons: buttons,
              mentions: [userPhoneJid]
            },
            quotedMsg
          );
        }
        needed = typeof getExpNeeded === "function" ? getExpNeeded(userData.level) : 1e3;
      }
      if (hasLeveledUp) {
        db.write(app.db).catch(() => {});
      }
    } catch (lvlErr) {
      console.error(paint("[RPG LEVEL UP ERROR]", "red", "1"), lvlErr.message);
    }
  }
}
export const __test = { refreshAdminData, withUsageButtons };
