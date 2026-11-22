// Menerjemahkan event WaClient (zapo) menjadi event bergaya Baileys pada sock.ev
import { proto } from "./proto.js";
import { isLidUser, jidNormalizedUser } from "./jid.js";

const REVOKE = 0, EDIT = 14;
const STUB_REVOKE = proto.WebMessageInfo?.StubType?.REVOKE ?? 1;

export function toWebMessage(ev) {
  const k = ev.key;
  const isLidP = k.participant && isLidUser(k.participant);
  return {
    key: {
      remoteJid: k.remoteJid, id: k.id, fromMe: k.fromMe, participant: k.participant,
      remoteJidAlt: k.remoteJidAlt, participantAlt: k.participantAlt,
      participantJid: isLidP ? k.participantAlt : k.participant,
      senderDevice: k.senderDevice
    },
    message: ev.message,
    pushName: ev.pushName,
    messageTimestamp: ev.timestampSeconds,
    broadcast: Boolean(k.isBroadcast),
    participant: k.participant,
    status: 2
  };
}

const lidMapOf = sock => sock.signalRepository.lidMapping;
function learnPair(sock, a, b) {
  if (!a || !b) return;
  if (isLidUser(a) && !isLidUser(b)) lidMapOf(sock).store([{ lid: a, pn: b }]);
  else if (isLidUser(b) && !isLidUser(a)) lidMapOf(sock).store([{ lid: b, pn: a }]);
}

const GROUP_ACTIONS = { add: "add", remove: "remove", promote: "promote", demote: "demote",
  linked_group_promote: "promote", linked_group_demote: "demote" };

export function attachEvents(sock) {
  const { client, ev } = sock;
  const names = new Map();

  client.on("auth_qr", ({ qr }) => ev.emit("connection.update", { qr }));
  client.on("auth_pairing_code", ({ code }) => ev.emit("connection.update", { pairingCode: code }));
  client.on("auth_paired", () => { sock._refreshUser(); ev.emit("creds.update", {}); });

  client.on("connection", e => {
    if (e.status === "open") {
      sock._refreshUser();
      ev.emit("connection.update", { connection: "open", isNewLogin: Boolean(e.isNewLogin) });
    } else if (e.status === "connecting") {
      ev.emit("connection.update", { connection: "connecting" });
    } else {
      const statusCode = e.isLogout ? 401 : (typeof e.code === "number" ? e.code : 428);
      const error = Object.assign(new Error(e.reason || "connection closed"), { output: { statusCode }, reason: e.reason, isBoom: true });
      ev.emit("connection.update", { connection: "close", lastDisconnect: { error, date: new Date() }, reason: e.reason });
    }
  });

  client.on("message", e => {
    const m = e.message || {};
    const wm = toWebMessage(e);
    learnPair(sock, e.key.participant, e.key.participantAlt);
    learnPair(sock, e.key.remoteJid, e.key.remoteJidAlt);
    const who = e.key.fromMe ? null : (e.key.participant || e.key.remoteJid);
    if (who && e.pushName && names.get(who) !== e.pushName) {
      names.set(who, e.pushName);
      const c = { id: jidNormalizedUser(who), notify: e.pushName };
      sock.contacts[c.id] = { ...(sock.contacts[c.id] || {}), ...c };
      ev.emit("contacts.update", [c]);
    }
    if (m.protocolMessage) return; // ditangani lewat message_protocol -> messages.update
    if (m.reactionMessage) {
      ev.emit("messages.reaction", [{ key: m.reactionMessage.key, reaction: { text: m.reactionMessage.text, key: e.key, senderTimestampMs: m.reactionMessage.senderTimestampMs } }]);
    }
    ev.emit("messages.upsert", { messages: [wm], type: e.offline ? "append" : "notify" });
  });

  client.on("message_protocol", e => {
    const pm = e.protocolMessage;
    if (!pm) return;
    const type = typeof pm.type === "number" ? pm.type : proto.Message.ProtocolMessage.Type[pm.type];
    const key = { remoteJid: e.key.remoteJid, id: pm.key?.id, fromMe: pm.key?.fromMe ?? false, participant: pm.key?.participant || e.key.participant };
    if (!key.id) return;
    if (type === REVOKE) {
      ev.emit("messages.update", [{ key, update: { messageStubType: STUB_REVOKE, message: null, protocolMessage: { type: REVOKE } } }]);
    } else if (type === EDIT && pm.editedMessage) {
      ev.emit("messages.update", [{ key, update: { message: { protocolMessage: { type: EDIT, key, editedMessage: pm.editedMessage } }, messageTimestamp: e.timestampSeconds } }]);
    }
  });

  client.on("message_addon", e => {
    const d = e.decrypted;
    if (!d) return;
    if (d.kind === "reaction") {
      ev.emit("messages.reaction", [{ key: d.reaction.key || { remoteJid: e.key.remoteJid, id: e.targetMessageId }, reaction: { text: d.reaction.text, key: e.key, senderTimestampMs: d.reaction.senderTimestampMs } }]);
    } else if (d.kind === "poll_vote") {
      const names = d.selectedOptionNames || [];
      const target = { remoteJid: e.key.remoteJid, id: e.targetMessageId, fromMe: undefined };
      const wm = toWebMessage({ ...e, message: { pollUpdateMessage: { pollCreationMessageKey: target } } });
      wm.pollUpdates = [{ pollUpdateMessageKey: e.key, vote: { selectedOptions: names }, selectedOptionNames: names, senderTimestampMs: d.pollVote?.senderTimestampMs }];
      ev.emit("messages.upsert", { messages: [wm], type: "notify" });
    } else if (d.kind === "message_edit" && d.message) {
      const key = { remoteJid: e.key.remoteJid, id: e.targetMessageId, fromMe: e.key.fromMe, participant: e.key.participant };
      ev.emit("messages.update", [{ key, update: { message: { protocolMessage: { type: EDIT, key, editedMessage: d.message } } } }]);
    }
  });

  client.on("receipt", e => {
    const status = { delivered: 3, read: 4, played: 5, inactive: 3 }[e.status] ?? 3;
    ev.emit("message-receipt.update", (e.messageIds || []).map(id => ({
      key: { remoteJid: e.chatJid, id, fromMe: true }, receipt: { userJid: e.participantJid || e.chatJid, status, readTimestamp: Math.floor(Date.now() / 1000) }
    })));
  });

  client.on("group", e => {
    const id = e.groupJid || e.chatJid;
    if (!id) return;
    const author = e.authorJid;
    const parts = (e.participants || []).map(p => ({
      id: p.jid || p.lidJid || p.phoneJid, lid: p.lidJid || (isLidUser(p.jid) ? p.jid : undefined),
      phoneNumber: p.phoneJid || (p.jid && !isLidUser(p.jid) ? p.jid : undefined),
      admin: p.role === "superadmin" ? "superadmin" : p.role === "admin" ? "admin" : null
    }));
    for (const p of parts) learnPair(sock, p.lid, p.phoneNumber);
    const act = GROUP_ACTIONS[e.action];
    if (act) {
      ev.emit("group-participants.update", { id, author, authorPn: author && !isLidUser(author) ? author : undefined, participants: parts, action: act });
      sock._invalidateGroup(id);
      return;
    }
    const base = { id, author };
    const upd = {
      subject: { subject: e.subject }, description: { desc: e.description, descId: e.descriptionId },
      announce: { announce: Boolean(e.enabled) }, restrict: { restrict: Boolean(e.enabled) },
      ephemeral: { ephemeralDuration: e.expirationSeconds ?? 0 },
      membership_approval_mode: { joinApprovalMode: Boolean(e.enabled) },
      member_add_mode: { memberAddMode: e.mode === "all_member_add" },
      no_frequently_forwarded: { noFrequentlyForwarded: Boolean(e.enabled) }
    }[e.action];
    if (upd) { sock._invalidateGroup(id); ev.emit("groups.update", [{ ...base, ...upd }]); return; }
    if (e.action === "created_membership_requests") {
      for (const r of e.membershipRequests || []) {
        ev.emit("group.join-request", { id, author: r.jid, authorPn: r.phoneJid, participant: r.jid, participantPn: r.phoneJid, action: "created", method: e.requestMethod });
      }
    } else if (e.action === "revoked_membership_requests") {
      for (const r of e.membershipRequests || []) ev.emit("group.join-request", { id, author, participant: r.jid, action: "revoked" });
    } else if (e.action === "create") {
      sock._invalidateGroup(id);
    } else if (e.action === "delete") {
      sock._invalidateGroup(id);
    }
  });

  client.on("presence", e => {
    const jid = e.chatJid;
    if (!jid) return;
    const last = e.type === "unavailable" ? "unavailable" : "available";
    ev.emit("presence.update", { id: jid, presences: { [jid]: { lastKnownPresence: last, lastSeen: e.lastSeen?.timestampSeconds ?? e.lastSeen } } });
  });
  client.on("chatstate", e => {
    const chat = e.chatJid;
    const who = e.participantJid || chat;
    if (!chat) return;
    const st = e.state === "recording" ? "recording" : e.state === "composing" ? "composing" : "paused";
    ev.emit("presence.update", { id: chat, presences: { [who]: { lastKnownPresence: st } } });
  });

  client.on("call", e => {
    ev.emit("call", [{
      id: e.callId, from: e.callCreatorJid || e.callerPnJid, chatId: e.groupJid || e.callCreatorJid,
      date: new Date((e.timestampSeconds || Date.now() / 1000) * 1000), isVideo: e.isVideo, isGroup: Boolean(e.groupJid),
      status: e.type === "offer" ? "offer" : e.type, offline: Boolean(e.offline)
    }]);
  });

  client.on("blocklist", r => ev.emit("blocklist.set", { blocklist: r.jids || [] }));
  client.on("stanza_error", e => ev.emit("stanza.error", e));
}
