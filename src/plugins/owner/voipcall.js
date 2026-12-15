// VoIP via plugin resmi @zapo-js/voip (sock.client.voip). Panggilan SUARA; video hanya sinyal (audio diputar dari file video).
// UX berbasis tombol: [📞 Join Call] -> bot menelepon penekan tombol; kontrol saat call; jawab/tolak/join panggilan masuk.
import os from "os";
import path from "path";
import fs from "fs";
import axios from "axios";
import { sendCallPanel } from "../../core/voip-ui.js";

const activeCalls = new Map(); // chatId -> sesi panggilan keluar
const muteState = new Map(); // callId -> boolean (CallInfo tidak menyimpan status mute lokal)
const VIDEO_EXT_RE = /\.(mp4|mov|webm|mkv|avi|m4v|3gp)(\?|#|$)/i;
const ME_WORDS = /^(me|saya|aku|gue|join|sini)$/i;

function getVoip(sock) {
  const voip = sock.client?.voip;
  if (!voip)
    throw new Error(
      "Plugin VoIP tidak aktif. Pastikan `@zapo-js/voip`, `libmlow-wasm-fork` dan `@roamhq/wrtc` terpasang (npm install)."
    );
  return voip;
}
async function fetchToTemp(url) {
  const file = path.join(
    os.tmpdir(),
    `voip_${Date.now()}_${Math.random().toString(16).slice(2, 8)}${path.extname(new URL(url).pathname) || ".audio"}`
  );
  const res = await axios.get(url, {
    responseType: "stream",
    timeout: 60000,
    headers: { "User-Agent": "Mozilla/5.0" }
  });
  await new Promise((ok, bad) => {
    const w = fs.createWriteStream(file);
    res.data.pipe(w);
    w.on("finish", ok);
    w.on("error", bad);
    res.data.on("error", bad);
  });
  return file;
}
async function downloadQuotedMedia(quoted) {
  const mime = quoted?.mimetype || quoted?.msg?.mimetype || "";
  const kind = /^video/.test(mime) ? "video" : /^audio/.test(mime) ? "audio" : null;
  if (!kind) return null;
  const buffer = await quoted.download();
  if (!buffer) throw new Error(`Gagal mendownload ${kind} dari balasan pesan.`);
  const filePath = path.join(
    os.tmpdir(),
    `voip_${kind}_${Date.now()}${kind === "video" ? ".mp4" : ".audio"}`
  );
  fs.writeFileSync(filePath, buffer);
  return filePath;
}
const live = voip =>
  voip.getCalls().filter(c => c.stateData?.state && c.stateData.state !== "ended");
// call id yang dituju perintah kontrol: sesi chat ini, atau (khusus owner) panggilan aktif apa pun
function resolveCallId(voip, ctx, chatId, arg) {
  if (arg) {
    const c = voip.getCalls().find(x => x.callId.startsWith(arg));
    if (c) return c.callId;
  }
  const s = activeCalls.get(chatId);
  if (s?.callId) return s.callId;
  if (ctx.isOwner) return live(voip)[0]?.callId;
  return undefined;
}
const controlButtons = p => [
  ["🔇 Mute / Unmute", `${p}voipsilent`],
  ["👍 React", `${p}voipreact 👍`],
  ["📴 Akhiri", `${p}voipend`]
];

export default {
  name: "voipcall",
  aliases: [
    "call",
    "voip",
    "vcall",
    "joincall",
    "voipend",
    "voipsilent",
    "voipreact",
    "voipanswer",
    "voipreject",
    "voipjoin",
    "voiplist"
  ],
  description:
    "Panggilan suara WhatsApp dengan tombol Join Call (bot menelepon kamu), kontrol call, dan jawab/tolak/join panggilan masuk.",
  category: "General",
  limit: true,
  execute: async (sock, ctx, msg) => {
    const voip = getVoip(sock);
    const chatId = ctx.from || msg.key?.remoteJid;
    const command = (ctx.command || "").toLowerCase();
    const args = ctx.args || [];
    const p = ctx.prefix || ".";
    const panel = o => sendCallPanel(sock, chatId, { quoted: msg, ...o });

    // ---------- panggilan masuk (owner) ----------
    if (["voipanswer", "voipreject", "voipjoin"].includes(command)) {
      if (!ctx.isOwner)
        return ctx.reply("–  *A C C E S S  D E N I E D*\n\nPerintah ini khusus untuk *Owner Bot*.");
      const list = voip.getCalls();
      const byId = args[0] && list.find(c => c.callId.startsWith(args[0]));
      if (command === "voipjoin") {
        const target = byId || list.find(c => c.groupJid || c.isGroupCall);
        if (!target) return ctx.reply("✦ Tidak ada panggilan grup yang bisa di-join.");
        try {
          await (["incoming_ringing", "ringing"].includes(target.stateData.state)
            ? voip.acceptCall(target.callId)
            : voip.joinCall(target.callId));
        } catch (e) {
          return ctx.reply(`❌ Gagal join call: ${e?.message || e}`);
        }
        return panel({
          title: "JOIN CALL",
          body: "🔗 Bergabung ke panggilan grup...",
          buttons: controlButtons(p)
        });
      }
      const ringing = list.filter(
        c =>
          c.direction === "incoming" && ["incoming_ringing", "ringing"].includes(c.stateData.state)
      );
      const target = byId || ringing[0];
      if (!target) return ctx.reply("✦ Tidak ada panggilan masuk yang sedang berdering.");
      if (command === "voipanswer") {
        await voip.acceptCall(target.callId);
        return panel({
          title: "PANGGILAN DIJAWAB",
          body: `✅ Terhubung dengan *${target.peerJid.split("@")[0]}*.`,
          buttons: controlButtons(p)
        });
      }
      await voip.rejectCall(target.callId);
      return ctx.reply(`✦ Panggilan dari ${target.peerJid.split("@")[0]} ditolak.`);
    }

    // ---------- kontrol ----------
    if (command === "voiplist") {
      const l = live(voip);
      if (!l.length) return ctx.reply("✦ Tidak ada panggilan aktif.");
      return ctx.reply(
        l
          .map(
            c =>
              `• ${c.callId.slice(0, 10)} ${c.direction} ${c.peerJid.split("@")[0]} [${c.stateData.state}]`
          )
          .join("\n")
      );
    }
    if (command === "voipend") {
      if (args[0] === "force" && ctx.isOwner) {
        for (const c of live(voip)) await voip.endCall(c.callId).catch(() => {});
        for (const [k, v] of activeCalls) {
          v.cleanup?.();
          activeCalls.delete(k);
        }
        return ctx.reply("✦ Semua panggilan dihentikan (force).");
      }
      const id = resolveCallId(voip, ctx, chatId, args[0]);
      if (!id) return ctx.reply("✦ Tidak ada panggilan di chat ini.");
      try {
        await voip.endCall(id);
      } catch (e) {
        return ctx.reply(`✦ Gagal menutup panggilan: ${e?.message || e}`);
      }
      return ctx.reply("✦ Menutup panggilan...");
    }
    if (command === "voipreact") {
      const id = resolveCallId(voip, ctx, chatId);
      if (!id) return ctx.reply("✦ Tidak ada panggilan di chat ini.");
      const emoji = args[0] || "👍";
      return ctx.reply(
        voip.sendReaction(id, emoji)
          ? `✦ Reaction ${emoji} terkirim.`
          : "✦ Gagal mengirim reaction (panggilan belum aktif)."
      );
    }
    if (command === "voipsilent") {
      const id = resolveCallId(voip, ctx, chatId);
      if (!id) return ctx.reply("✦ Tidak ada panggilan di chat ini.");
      const muted = !muteState.get(id);
      voip.setMute(id, muted);
      muteState.set(id, muted);
      if (muteState.size > 50) muteState.delete(muteState.keys().next().value);
      return ctx.reply(muted ? "✦ Mikrofon dimatikan (mute)." : "✦ Mikrofon dinyalakan kembali.");
    }

    // ---------- panggilan keluar ----------
    if (activeCalls.has(chatId)) {
      return panel({
        title: "PANGGILAN BERJALAN",
        body: "⚠️ Sudah ada panggilan di chat ini.",
        buttons: controlButtons(p)
      });
    }
    const first = args[0];
    const wantsHelp = first && /^(help|bantuan|\?)$/i.test(first);
    const mentioned = (ctx.mentionedJid || [])[0];
    // target: "me"/alias joincall/tanpa argumen+balas media -> pengirim; angka -> nomor; @mention -> orang itu
    let target = null;
    if (command === "joincall" || (first && ME_WORDS.test(first))) target = ctx.senderNumber;
    else if (first && /\d{5,}/.test(first.replace(/\D/g, "")) && !/^https?:/i.test(first))
      target = first.replace(/\D/g, "");
    else if (mentioned) target = String(mentioned).split("@")[0].replace(/\D/g, "");
    else if (!first && ctx.quoted) target = ctx.senderNumber;

    if (wantsHelp || !target) {
      return panel({
        title: "V O I P  C A L L",
        body:
          `Tekan *Join Call* dan bot akan menelepon kamu.\n\n` +
          `• \`${p}call me\` — telepon kamu\n• \`${p}call 628xxx\` atau \`${p}call @tag\` — telepon orang lain\n` +
          `• Balas audio/video + \`${p}call me\` — putar audio itu saat tersambung\n• Opsi: \`auto\` (tutup setelah audio selesai), \`loop\`, atau tautan audio\n` +
          `• Video diputar sebagai audio saja.`,
        buttons: [
          ["📞 Join Call", `${p}call me`],
          ["❓ Bantuan", `${p}call help`]
        ]
      });
    }
    if (!target) return ctx.reply("❌ Nomor telepon tidak valid.");

    const auto = args.some((a, i) => i > 0 && /^auto$/i.test(a));
    const loop = args.some((a, i) => i > 0 && /^loop$/i.test(a));
    const urls = args.filter((a, i) => i > 0 && /^https?:\/\//i.test(a));
    const tempFiles = [],
      queue = [];
    let hasVideo = false;
    try {
      if (ctx.quoted) {
        const q = await downloadQuotedMedia(ctx.quoted).catch(() => null);
        if (q) {
          tempFiles.push(q);
          queue.push(q);
          hasVideo = VIDEO_EXT_RE.test(q) || /^video/.test(ctx.quoted?.mimetype || "");
        }
      }
      for (const u of urls) {
        const f = await fetchToTemp(u);
        tempFiles.push(f);
        queue.push(f);
        hasVideo = hasVideo || VIDEO_EXT_RE.test(u);
      }
    } catch (e) {
      tempFiles.forEach(f => fs.rm(f, { force: true }, () => {}));
      return ctx.reply(`❌ Gagal menyiapkan media: ${e?.message || e}`);
    }

    const session = { callId: null, idx: 0, cleanup: () => {} };
    const handlers = [];
    const on = (ev, fn) => {
      sock.client.on(ev, fn);
      handlers.push([ev, fn]);
    };
    session.cleanup = () => {
      for (const [ev, fn] of handlers) sock.client.off(ev, fn);
      tempFiles.forEach(f => fs.rm(f, { force: true }, () => {}));
    };
    const again = [
      ["📞 Join Call Lagi", `${p}call ${target === ctx.senderNumber ? "me" : target}`]
    ];

    const playNext = async () => {
      if (!queue.length) return;
      if (session.idx >= queue.length) {
        if (loop) session.idx = 0;
        else {
          if (auto) await voip.endCall(session.callId).catch(() => {});
          return;
        }
      }
      try {
        await voip.loadAudio(session.callId, queue[session.idx++]);
      } catch (e) {
        sock
          .sendMessage(chatId, { text: `Gagal memutar audio: ${e?.message || e}` })
          .catch(() => {});
      }
    };

    try {
      session.callId = await voip.startCall({ peerJid: `${target}@s.whatsapp.net` });
      activeCalls.set(chatId, session);
      await panel({
        title: "MEMANGGIL",
        body: `📞 Menelepon *${target}*...${hasVideo ? "\n(video diputar sebagai audio)" : ""}\nAngkat telepon di WhatsApp kamu.`,
        buttons: [["📴 Batalkan", `${p}voipend`]]
      });
      const mine = c => c?.callId === session.callId;
      let notified = "";
      on("voip_call_state", call => {
        if (!mine(call)) return;
        const st = call.stateData?.state;
        if (st === notified) return;
        notified = st;
        if (st === "active")
          panel({
            title: "TERHUBUNG",
            body: `✅ Panggilan dengan *${target}* tersambung.`,
            buttons: controlButtons(p)
          });
      });
      on("voip_call_outbound_audio_finished", call => {
        if (mine(call)) playNext();
      });
      on("voip_call_ended", call => {
        if (!mine(call)) return;
        const reason = call.stateData?.endReason;
        activeCalls.delete(chatId);
        session.cleanup();
        const text =
          reason === "declined"
            ? `Panggilan ke *${target}* ditolak.`
            : reason === "timeout"
              ? `Panggilan ke *${target}* tidak diangkat.`
              : `Panggilan ke *${target}* berakhir${reason ? ` (${reason})` : ""}.`;
        panel({ title: "PANGGILAN BERAKHIR", body: text, buttons: again });
      });
      on("voip_call_error", e => {
        if (e?.call && !mine(e.call)) return;
        sock
          .sendMessage(chatId, { text: `Call error: ${e?.error?.message || e?.message || e}` })
          .catch(() => {});
      });
      if (queue.length) await playNext();
    } catch (e) {
      console.error("[ VOIP ] error:", e);
      activeCalls.delete(chatId);
      session.cleanup();
      return panel({ title: "GAGAL MEMANGGIL", body: `❌ ${e?.message || e}`, buttons: again });
    }
  }
};
