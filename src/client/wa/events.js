import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { app } from "@/core/state.js";
import * as jidMod from "@/client/wa/utils.js";
import { proto } from "@/client/wa/utils.js";

// Menerjemahkan event WaClient (zapo) menjadi event ringkas pada sock.ev

const REVOKE = 0,
  EDIT = 14;

const STUB_REVOKE = proto.WebMessageInfo?.StubType?.REVOKE ?? 1;

const POLL_KEYS = [
  "pollCreationMessage",
  "pollCreationMessageV2",
  "pollCreationMessageV3",
  "pollCreationMessageV5",
  "pollCreationMessageV6"
];

// Logout PERMANEN (akun/perangkat memang tidak valid lagi). Alasan logout lain dari zapo (syncd_failure, *_timeout,
// storage_quota_exceeded, missing_*_salt, lid_migration_*, ...) bersifat internal & bisa pulih: jangan hapus sesi.
const HARD_LOGOUT_REASONS = new Set([
  "stream_error_device_removed",
  "stream_error_force_logout",
  "unknown_companion",
  "primary_identity_key_change",
  "invalid_adv_status",
  "md_opt_out",
  "account_locked",
  "user_initiated",
  "failure_not_authorized"
]);

// Event resmi zapo-js yang tidak punya padanan baileys: diteruskan apa adanya sebagai ev "zapo.<nama>"
// dan juga sebagai "zapo.event" ({ event, data }). Contoh: sock.ev.on("zapo.mutation", e => …).
const ZAPO_PASSTHROUGH = [
  "auth_pairing_required",
  "auth_passkey_required",
  "message_bot_chunk",
  "message_unavailable",
  "newsletter",
  "newsletter_message_update",
  "mex_notification",
  "business",
  "picture",
  "privacy",
  "own_username",
  "mutation",
  "mutation_send",
  "history_sync_chunk",
  "group_history_bundle",
  "offline_resume",
  "offline_thread_metadata",
  "stream_failure",
  "mobile_registration_code",
  "mobile_account_takeover_notice",
  "companion_host_linked",
  "companion_host_revoked",
  "companion_host_error"
];

// Pengamatan mentah (frame/stanza): opt-in agar tidak membebani — set ZAPO_DEBUG_EVENTS=1
const ZAPO_DEBUG_EVENTS = [
  "debug_connection_success",
  "debug_notification",
  "debug_privacy_token",
  "debug_client_error",
  "debug_unhandled_stanza",
  "debug_decrypted_payload",
  "debug_transport_frame_in",
  "debug_transport_frame_out",
  "debug_transport_node_in",
  "debug_transport_node_out",
  "debug_transport_decode_error"
];

const GROUP_ACTIONS = {
  add: "add",
  remove: "remove",
  promote: "promote",
  demote: "demote",
  linked_group_promote: "promote",
  linked_group_demote: "demote"
};

function toWebMessage(ev) {
  const k = ev.key;
  const isLidP = k.participant && jidMod.isLidUser(k.participant);
  return {
    key: {
      remoteJid: k.remoteJid,
      id: k.id,
      fromMe: k.fromMe,
      participant: k.participant,
      remoteJidAlt: k.remoteJidAlt,
      participantAlt: k.participantAlt,
      participantJid: isLidP ? k.participantAlt : k.participant,
      participantLid: isLidP ? k.participant : undefined,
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

function lidMapOf(sock) {
  return sock.signalRepository.lidMapping;
}

function learnPair(sock, a, b) {
  if (!a || !b) return;
  if (jidMod.isLidUser(a) && !jidMod.isLidUser(b)) lidMapOf(sock).store([{ lid: a, pn: b }]);
  else if (jidMod.isLidUser(b) && !jidMod.isLidUser(a)) lidMapOf(sock).store([{ lid: b, pn: a }]);
}

function sha256hex(t) {
  return crypto.createHash("sha256").update(Buffer.from(t, "utf8")).digest("hex");
}

function pollOf(m) {
  m =
    m?.ephemeralMessage?.message ||
    m?.viewOnceMessage?.message ||
    m?.documentWithCaptionMessage?.message ||
    m;
  for (const k of POLL_KEYS) if (m?.[k]?.options) return m[k];
  return null;
}

/** Registri opsi poll (id -> nama opsi). zapo hanya memberi nama opsi jika archive pesan aktif; di sini kita simpan sendiri. */
class PollRegistry {
  constructor(file) {
    this.file = file;
    this.map = new Map();
    this.timer = null;
    this._load();
  }
  _load() {
    try {
      for (const [id, v] of Object.entries(JSON.parse(fs.readFileSync(this.file, "utf8"))))
        this.map.set(id, v);
    } catch {}
  }
  _save() {
    if (!this.file || this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      try {
        fs.mkdirSync(path.dirname(this.file), { recursive: true });
        fs.writeFileSync(this.file, JSON.stringify(Object.fromEntries(this.map)));
      } catch {}
    }, 2000);
    this.timer.unref?.();
  }
  remember(id, message) {
    const poll = pollOf(message);
    if (!id || !poll) return;
    this.map.set(id, poll.options.map(o => o.optionName).filter(Boolean));
    while (this.map.size > 3000) this.map.delete(this.map.keys().next().value);
    this._save();
  }
  names(id, hashes) {
    const opts =
      this.map.get(id) ||
      app.sessions.pollMappings?.[id]?.options?.map?.(o => o.optionName || o.name || o) ||
      null;
    const hex = (hashes ?? []).map(h => Buffer.from(h).toString("hex"));
    if (!opts) return hex;
    const byHash = new Map(opts.map(n => [sha256hex(n), n]));
    return hex.map(h => byHash.get(h)).filter(Boolean);
  }
}

function attachEvents(sock) {
  const { client, ev } = sock;
  const names = new Map();
  const pendingVotes = new Map(); // id stanza vote -> timer (fallback bila dekripsi addon tidak datang)
  const polls = (sock.polls = new PollRegistry(
    path.join(process.cwd(), "session", "poll-options.json")
  ));
  client.on("message_send", e => polls.remember(e.id, e.message));

  client.on("auth_qr", ({ qr }) => ev.emit("connection.update", { qr }));
  client.on("auth_pairing_code", ({ code }) => ev.emit("connection.update", { pairingCode: code }));
  client.on("auth_paired", () => {
    sock._refreshUser();
    ev.emit("creds.update", {});
  });

  client.on("connection", e => {
    if (e.status === "open") {
      sock._refreshUser();
      ev.emit("connection.update", { connection: "open", isNewLogin: Boolean(e.isNewLogin) });
    } else if (e.status === "connecting") {
      ev.emit("connection.update", { connection: "connecting" });
    } else {
      const hard = e.isLogout ? HARD_LOGOUT_REASONS.has(e.reason) : e.code === 401;
      const statusCode = hard
        ? 401
        : e.isLogout
          ? 428
          : typeof e.code === "number" && e.code !== 401
            ? e.code
            : 428;
      if (e.isLogout && !hard)
        console.log(
          `[wa] logout internal zapo (${e.reason}) — dianggap sementara, sesi TIDAK dihapus`
        );
      const error = Object.assign(new Error(e.reason || "connection closed"), {
        output: { statusCode },
        reason: e.reason,
        isBoom: true
      });
      ev.emit("connection.update", {
        connection: "close",
        lastDisconnect: { error, date: new Date() },
        reason: e.reason
      });
    }
  });

  client.on("message", e => {
    const m = e.message ?? {};
    polls.remember(e.key.id, m);
    const wm = toWebMessage(e);
    learnPair(sock, e.key.participant, e.key.participantAlt);
    learnPair(sock, e.key.remoteJid, e.key.remoteJidAlt);
    const who = e.key.fromMe ? null : e.key.participant || e.key.remoteJid;
    if (who && e.pushName && names.get(who) !== e.pushName) {
      names.set(who, e.pushName);
      const c = { id: jidMod.jidNormalizedUser(who), notify: e.pushName };
      sock.contacts[c.id] = { ...(sock.contacts[c.id] || {}), ...c };
      ev.emit("contacts.update", [c]);
    }
    if (m.protocolMessage) return; // ditangani lewat message_protocol -> messages.update
    if (m.pollUpdateMessage && !m.pollUpdateMessage.vote?.selectedOptions) {
      // vote terenkripsi: zapo mendekripsinya di message_addon (id stanza sama). Tahan upsert mentah agar
      // tidak mengambil lock anti-duplikat bot; teruskan hanya bila dekripsi gagal.
      const t = setTimeout(() => {
        pendingVotes.delete(e.key.id);
        ev.emit("messages.upsert", { messages: [wm], type: "notify" });
      }, 5000);
      t.unref?.();
      pendingVotes.set(e.key.id, t);
      return;
    }
    if (m.reactionMessage) {
      ev.emit("messages.reaction", [
        {
          key: m.reactionMessage.key,
          reaction: {
            text: m.reactionMessage.text,
            key: e.key,
            senderTimestampMs: m.reactionMessage.senderTimestampMs
          }
        }
      ]);
    }
    ev.emit("messages.upsert", { messages: [wm], type: e.offline ? "append" : "notify" });
  });

  client.on("message_protocol", e => {
    const pm = e.protocolMessage;
    if (!pm) return;
    const type =
      typeof pm.type === "number" ? pm.type : proto.Message.ProtocolMessage.Type[pm.type];
    const key = {
      remoteJid: e.key.remoteJid,
      id: pm.key?.id,
      fromMe: e.key.fromMe,
      participant: e.key.participant || pm.key?.participant
    };
    if (!key.id) return;
    if (type === REVOKE) {
      ev.emit("messages.update", [
        {
          key,
          update: { messageStubType: STUB_REVOKE, message: null, protocolMessage: { type: REVOKE } }
        }
      ]);
    } else if (type === EDIT && pm.editedMessage) {
      ev.emit("messages.update", [
        {
          key,
          update: {
            message: { protocolMessage: { type: EDIT, key, editedMessage: pm.editedMessage } },
            messageTimestamp: e.timestampSeconds
          }
        }
      ]);
    }
  });

  client.on("message_addon", e => {
    const d = e.decrypted;
    if (!d) return;
    if (d.kind === "reaction") {
      ev.emit("messages.reaction", [
        {
          key: d.reaction.key || { remoteJid: e.key.remoteJid, id: e.targetMessageId },
          reaction: {
            text: d.reaction.text,
            key: e.key,
            senderTimestampMs: d.reaction.senderTimestampMs
          }
        }
      ]);
    } else if (d.kind === "poll_vote") {
      clearTimeout(pendingVotes.get(e.key.id));
      pendingVotes.delete(e.key.id);
      const hashes = d.pollVote?.selectedOptions ?? [];
      const names = d.selectedOptionNames?.length
        ? d.selectedOptionNames
        : polls.names(e.targetMessageId, hashes);
      const target = { remoteJid: e.key.remoteJid, id: e.targetMessageId, fromMe: undefined };
      const wm = toWebMessage({
        ...e,
        message: { pollUpdateMessage: { pollCreationMessageKey: target } }
      });
      wm.pollUpdates = [
        {
          pollUpdateMessageKey: e.key,
          vote: { selectedOptions: names },
          selectedOptionNames: names,
          senderTimestampMs: d.pollVote?.senderTimestampMs
        }
      ];
      ev.emit("messages.upsert", { messages: [wm], type: "notify" });
    } else if (d.kind === "message_edit" && d.message) {
      const key = {
        remoteJid: e.key.remoteJid,
        id: e.targetMessageId,
        fromMe: e.key.fromMe,
        participant: e.key.participant
      };
      ev.emit("messages.update", [
        {
          key,
          update: { message: { protocolMessage: { type: EDIT, key, editedMessage: d.message } } }
        }
      ]);
    }
  });

  client.on("receipt", e => {
    const status = { delivered: 3, read: 4, played: 5, inactive: 3 }[e.status] ?? 3;
    ev.emit(
      "message-receipt.update",
      (e.messageIds ?? []).map(id => ({
        key: { remoteJid: e.chatJid, id, fromMe: true },
        receipt: {
          userJid: e.participantJid || e.chatJid,
          status,
          readTimestamp: Math.floor(Date.now() / 1000)
        }
      }))
    );
  });

  client.on("group", e => {
    const id = e.groupJid || e.chatJid;
    if (!id) return;
    const author = e.authorJid;
    const parts = (e.participants ?? []).map(p => ({
      id: p.jid || p.lidJid || p.phoneJid,
      lid: p.lidJid || (jidMod.isLidUser(p.jid) ? p.jid : undefined),
      phoneNumber: p.phoneJid || (p.jid && !jidMod.isLidUser(p.jid) ? p.jid : undefined),
      admin: p.role === "superadmin" ? "superadmin" : p.role === "admin" ? "admin" : null
    }));
    for (const p of parts) learnPair(sock, p.lid, p.phoneNumber);
    const act = GROUP_ACTIONS[e.action];
    if (act) {
      ev.emit("group-participants.update", {
        id,
        author,
        authorPn: author && !jidMod.isLidUser(author) ? author : undefined,
        participants: parts,
        action: act
      });
      sock._invalidateGroup(id);
      return;
    }
    const base = { id, author };
    const upd = {
      subject: { subject: e.subject },
      description: { desc: e.description, descId: e.descriptionId },
      announce: { announce: Boolean(e.enabled) },
      restrict: { restrict: Boolean(e.enabled) },
      ephemeral: { ephemeralDuration: e.expirationSeconds ?? 0 },
      membership_approval_mode: { joinApprovalMode: Boolean(e.enabled) },
      member_add_mode: { memberAddMode: e.mode === "all_member_add" },
      no_frequently_forwarded: { noFrequentlyForwarded: Boolean(e.enabled) }
    }[e.action];
    if (upd) {
      sock._invalidateGroup(id);
      ev.emit("groups.update", [{ ...base, ...upd }]);
      return;
    }
    if (e.action === "created_membership_requests") {
      for (const r of e.membershipRequests ?? []) {
        ev.emit("group.join-request", {
          id,
          author: r.jid,
          authorPn: r.phoneJid,
          participant: r.jid,
          participantPn: r.phoneJid,
          action: "created",
          method: e.requestMethod
        });
      }
    } else if (e.action === "revoked_membership_requests") {
      for (const r of e.membershipRequests ?? [])
        ev.emit("group.join-request", { id, author, participant: r.jid, action: "revoked" });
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
    ev.emit("presence.update", {
      id: jid,
      presences: {
        [jid]: { lastKnownPresence: last, lastSeen: e.lastSeen?.timestampSeconds ?? e.lastSeen }
      }
    });
  });
  client.on("chatstate", e => {
    const chat = e.chatJid;
    const who = e.participantJid || chat;
    if (!chat) return;
    const st =
      e.state === "recording" ? "recording" : e.state === "composing" ? "composing" : "paused";
    ev.emit("presence.update", { id: chat, presences: { [who]: { lastKnownPresence: st } } });
  });

  // Plugin VoIP mengklaim stanza <call>; terjemahkan event-nya ke event "call" ringkas.
  // Dedup: bila event "call" mentah juga muncul untuk id+status yang sama, hanya satu yang diteruskan.
  const seenCall = new Set();
  function emitCall(c) {
    const k = `${c.id}:${c.status}`;
    if (seenCall.has(k)) return;
    seenCall.add(k);
    setTimeout(() => seenCall.delete(k), 5000).unref?.();
    ev.emit("call", [c]);
  }
  client.on("voip_call_incoming", call =>
    emitCall({
      id: call.callId,
      from: call.callCreator || call.peerJid,
      chatId: call.groupJid || call.peerJid,
      date: call.createdAt || new Date(),
      isVideo: call.mediaType === "video",
      isGroup: Boolean(call.groupJid || call.isGroupCall),
      status: "offer"
    })
  );
  client.on("voip_call_ended", call => {
    if (call.direction === "incoming")
      emitCall({
        id: call.callId,
        from: call.callCreator || call.peerJid,
        chatId: call.groupJid || call.peerJid,
        date: new Date(),
        isVideo: call.mediaType === "video",
        isGroup: Boolean(call.groupJid),
        status: call.stateData?.endReason === "declined" ? "reject" : "terminate"
      });
  });

  client.on("call", e => {
    emitCall({
      id: e.callId,
      from: e.callCreatorJid || e.callerPnJid,
      chatId: e.groupJid || e.callCreatorJid,
      date: new Date((e.timestampSeconds || Date.now() / 1000) * 1000),
      isVideo: e.isVideo,
      isGroup: Boolean(e.groupJid),
      status: e.type === "offer" ? "offer" : e.type,
      offline: Boolean(e.offline)
    });
  });

  client.on("blocklist", r => ev.emit("blocklist.set", { blocklist: r.jids ?? [] }));
  client.on("stanza_error", e => ev.emit("stanza.error", e));

  function forward(name) {
    return client.on(name, data => {
      try {
        ev.emit(`zapo.${name}`, data);
        ev.emit("zapo.event", { event: name, data });
      } catch (e) {
        sock.logger?.warn?.(`pengendali zapo.${name} gagal: ${e?.message || e}`);
      }
    });
  }
  ZAPO_PASSTHROUGH.forEach(forward);
  if (process.env.ZAPO_DEBUG_EVENTS === "1") ZAPO_DEBUG_EVENTS.forEach(forward);
}

export { toWebMessage, HARD_LOGOUT_REASONS, ZAPO_PASSTHROUGH, ZAPO_DEBUG_EVENTS, attachEvents };
