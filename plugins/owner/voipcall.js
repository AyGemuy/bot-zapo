// VoIP via plugin resmi @zapo-js/voip (sock.client.voip): panggilan SUARA & VIDEO, banyak panggilan sekaligus
// (multi join / out), panggilan grup, dan kontrol per call-id atau "all". Video: file video / gambar yang dibalas,
// tautan video, atau latar polos — dikirim sebagai H.264 lewat ffmpeg (src/client/voip-video.js).
import os from "os";
import path from "path";
import fs from "fs";
import axios from "axios";
import { sendCallPanel } from "../../src/client/voip-ui.js";
import { app } from "../../src/core/state.js";
import { startVideoFeed } from "../../src/client/voip-video.js";

const sessions = new Map(); // callId -> sesi panggilan keluar { callId, chatId, target, video, cleanup }
const muteState = new Map(); // callId -> boolean (CallInfo tidak menyimpan status mute lokal)
const VIDEO_EXT_RE = /\.(mp4|mov|webm|mkv|avi|m4v|3gp)(\?|#|$)/i;
const IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif|bmp)(\?|#|$)/i;
const ME_WORDS = /^(me|saya|aku|gue|join|sini)$/i;
const VIDEO_WORDS = /^(video|vid|vc|vcall)$/i;
const RINGING = ["incoming_ringing", "ringing"];

function getVoip(sock) {
  const voip = sock.client?.voip;
  if (!voip)
    throw new Error(
      "Plugin VoIP tidak aktif. Pastikan `@zapo-js/voip`, `libmlow-wasm-fork` dan `@roamhq/wrtc` terpasang (npm install)."
    );
  return voip;
}
function short(id) {
  return String(id || "").slice(0, 10);
}
function num(jid) {
  return String(jid || "")
    .split("@")[0]
    .split(":")[0];
}
function isLive(c) {
  return Boolean(c.stateData?.state) && c.stateData.state !== "ended";
}
function live(voip) {
  return voip.getCalls().filter(isLive);
}
function isGroup(c) {
  return Boolean(c.groupJid || c.isGroupCall);
}
function isVideo(c) {
  return c.mediaType === "video" || c.isVideo === true;
}
function describe(c) {
  const who = isGroup(c) ? `grup ${num(c.groupJid)}` : num(c.peerJid);
  return `• \`${short(c.callId)}\` ${c.direction === "incoming" ? "⬇" : "⬆"} ${isVideo(c) ? "🎥" : "🎙"} ${who} [${c.stateData?.state}]`;
}
async function fetchToTemp(url) {
  const file = path.join(
    os.tmpdir(),
    `voip_${Date.now()}_${Math.random().toString(16).slice(2, 8)}${path.extname(new URL(url).pathname) || ".media"}`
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
  const kind = /^video/.test(mime)
    ? "video"
    : /^audio/.test(mime)
      ? "audio"
      : /^image/.test(mime)
        ? "image"
        : null;
  if (!kind) return null;
  const buffer = await quoted.download();
  if (!buffer) throw new Error(`Gagal mendownload ${kind} dari balasan pesan.`);
  const ext = kind === "video" ? ".mp4" : kind === "image" ? ".jpg" : ".audio";
  const filePath = path.join(os.tmpdir(), `voip_${kind}_${Date.now()}${ext}`);
  fs.writeFileSync(filePath, buffer);
  return { file: filePath, kind };
}

/**
 * Call-id yang dituju perintah kontrol. arg: awalan id, "all", atau kosong.
 * Non-owner hanya boleh menyentuh panggilan yang ia mulai dari chat ini; owner boleh panggilan aktif apa pun.
 */
function resolveCallIds(voip, ctx, chatId, arg) {
  const mine = [...sessions.values()].filter(s => s.chatId === chatId).map(s => s.callId);
  const pool = ctx.isOwner ? live(voip).map(c => c.callId) : mine;
  if (/^all$/i.test(arg || "")) return ctx.isOwner ? pool : mine;
  if (arg) {
    const hit = (ctx.isOwner ? voip.getCalls().map(c => c.callId) : mine).filter(id =>
      id.startsWith(arg)
    );
    return hit.slice(0, 1);
  }
  return mine.length ? mine.slice(-1) : pool.slice(0, 1);
}
function controlButtons(p, id) {
  const sfx = id ? ` ${short(id)}` : "";
  return [
    ["🔇 Mute / Unmute", `${p}voipsilent${sfx}`],
    ["👍 React", `${p}voipreact 👍${sfx}`],
    ["📴 Akhiri", `${p}voipend${sfx}`]
  ];
}

// Pesan sistem: aman dari error pengiriman.
async function safe(fn, label) {
  try {
    return await fn();
  } catch (e) {
    console.log(`[ VOIP ] ${label}: ${e?.message || e}`);
    return null;
  }
}

export default {
  name: "voipcall",
  aliases: [
    "call",
    "voip",
    "vcall",
    "videocall",
    "gcall",
    "groupcall",
    "joincall",
    "voipend",
    "voipsilent",
    "voipreact",
    "voipanswer",
    "voipreject",
    "voipjoin",
    "voipleave",
    "voipvideo",
    "voiplist"
  ],
  description:
    "Panggilan suara & video WhatsApp: bot menelepon (banyak nomor/panggilan sekaligus), panggilan grup, join/keluar/jawab/tolak multi-call, kontrol mute/video.",
  category: "General",
  limit: true,
  async execute(sock, ctx, msg) {
    const voip = getVoip(sock);
    const chatId = ctx.from || msg.key?.remoteJid;
    const command = (ctx.command || "").toLowerCase();
    const args = ctx.args || [];
    const p = ctx.prefix || ".";
    function panel(o) {
      return sendCallPanel(sock, chatId, { quoted: msg, ...o });
    }
    const list = () => voip.getCalls();
    const byPrefix = a => (a ? list().find(c => c.callId.startsWith(a)) : null);

    // ---------- panggilan masuk: jawab / tolak / join (satu, banyak, atau "all") — owner ----------
    if (["voipanswer", "voipreject", "voipjoin"].includes(command)) {
      if (!ctx.isOwner) return ctx.msg("owner");
      const all = /^all$/i.test(args[0] || "");
      let targets;
      if (command === "voipjoin")
        targets = all
          ? list().filter(c => isLive(c) && isGroup(c) && c.direction === "incoming")
          : [byPrefix(args[0]) || list().find(c => isLive(c) && isGroup(c))].filter(Boolean);
      else
        targets = all
          ? list().filter(c => c.direction === "incoming" && RINGING.includes(c.stateData?.state))
          : [
              byPrefix(args[0]) ||
                list().find(c => c.direction === "incoming" && RINGING.includes(c.stateData?.state))
            ].filter(Boolean);
      if (!targets.length)
        return ctx.reply(
          command === "voipjoin"
            ? "✦ Tidak ada panggilan grup yang bisa di-join."
            : "✦ Tidak ada panggilan masuk yang sedang berdering."
        );
      const done = [],
        failed = [];
      for (const t of targets) {
        try {
          if (command === "voipreject") await voip.rejectCall(t.callId);
          else if (RINGING.includes(t.stateData?.state)) await voip.acceptCall(t.callId);
          else await voip.joinCall(t.callId);
          done.push(t);
        } catch (e) {
          failed.push(`${short(t.callId)}: ${e?.message || e}`);
        }
      }
      const verb = { voipanswer: "dijawab", voipreject: "ditolak", voipjoin: "di-join" }[command];
      const text =
        (done.length ? `${verb} (${done.length}):\n${done.map(describe).join("\n")}` : "") +
        (failed.length ? `\n\n❌ Gagal:\n${failed.join("\n")}` : "");
      return command === "voipreject"
        ? ctx.reply(`✦ Panggilan ${text.trim()}`)
        : panel({
            title: command === "voipjoin" ? "JOIN CALL" : "PANGGILAN DIJAWAB",
            body: `✅ ${text.trim()}`,
            buttons: done.length === 1 ? controlButtons(p, done[0].callId) : controlButtons(p)
          });
    }

    // ---------- daftar ----------
    if (command === "voiplist") {
      const l = live(voip);
      if (!l.length) return ctx.reply("✦ Tidak ada panggilan aktif.");
      return ctx.reply(
        `*Panggilan aktif (${l.length})*\n${l.map(describe).join("\n")}\n\n_Kontrol: ${p}voipend|voipleave|voipsilent <id|all>_`
      );
    }

    // ---------- keluar dari panggilan grup / akhiri (satu, banyak, all) ----------
    if (command === "voipleave" || command === "voipend") {
      if (args[0] === "force" && ctx.isOwner) {
        for (const c of live(voip)) await voip.endCall(c.callId).catch(() => {});
        for (const s of sessions.values()) s.cleanup();
        sessions.clear();
        return ctx.reply("✦ Semua panggilan dihentikan (force).");
      }
      const ids = resolveCallIds(voip, ctx, chatId, args[0]);
      if (!ids.length) return ctx.reply("✦ Tidak ada panggilan yang cocok.");
      const out = [];
      for (const id of ids) {
        const c = voip.getCall(id);
        try {
          if (command === "voipleave" && c && isGroup(c)) await voip.leaveCall(id);
          else await voip.endCall(id);
          out.push(`✓ ${short(id)}`);
        } catch (e) {
          out.push(`✗ ${short(id)}: ${e?.message || e}`);
        }
      }
      return ctx.reply(`✦ ${command === "voipleave" ? "Keluar" : "Menutup"}:\n${out.join("\n")}`);
    }

    if (command === "voipreact") {
      const emoji = args.find(a => !/^[0-9a-f]{6,}$/i.test(a) && !/^all$/i.test(a)) || "👍";
      const idArg = args.find(a => /^[0-9a-f]{6,}$/i.test(a) || /^all$/i.test(a));
      const ids = resolveCallIds(voip, ctx, chatId, idArg);
      if (!ids.length) return ctx.reply("✦ Tidak ada panggilan yang cocok.");
      const ok = ids.filter(id => voip.sendReaction(id, emoji)).length;
      return ctx.reply(
        ok ? `✦ Reaction ${emoji} terkirim (${ok}).` : "✦ Gagal mengirim reaction (belum aktif)."
      );
    }
    if (command === "voipsilent") {
      const ids = resolveCallIds(voip, ctx, chatId, args[0]);
      if (!ids.length) return ctx.reply("✦ Tidak ada panggilan yang cocok.");
      const res = [];
      for (const id of ids) {
        const muted = !muteState.get(id);
        voip.setMute(id, muted);
        muteState.set(id, muted);
        res.push(`${short(id)}: ${muted ? "🔇 mute" : "🎙 aktif"}`);
        if (muteState.size > 50) muteState.delete(muteState.keys().next().value);
      }
      return ctx.reply(`✦ Mikrofon\n${res.join("\n")}`);
    }

    // ---------- video: on | off | upgrade | accept | reject ----------
    if (command === "voipvideo") {
      const act = (
        args.find(a => /^(on|off|upgrade|accept|reject|terima|tolak)$/i.test(a)) || "upgrade"
      ).toLowerCase();
      const idArg = args.find(a => /^[0-9a-f]{6,}$/i.test(a) || /^all$/i.test(a));
      const ids = resolveCallIds(voip, ctx, chatId, idArg);
      if (!ids.length) return ctx.reply("✦ Tidak ada panggilan yang cocok.");
      const out = [];
      for (const id of ids) {
        const c = voip.getCall(id);
        try {
          if (act === "accept" || act === "terima") await voip.acceptVideoUpgrade(id);
          else if (act === "reject" || act === "tolak") await voip.rejectVideoUpgrade(id);
          else if (act === "on" || act === "off") {
            if (c && isGroup(c)) await voip.setVideoEnabled(id, act === "on");
            else if (act === "on") await voip.requestVideoUpgrade(id);
            else throw new Error("panggilan 1:1 tidak bisa mematikan video");
          } else {
            const r = await voip.requestVideoUpgrade(id);
            out.push(`✓ ${short(id)} → ${r}`);
            continue;
          }
          out.push(`✓ ${short(id)}`);
        } catch (e) {
          out.push(`✗ ${short(id)}: ${e?.message || e}`);
        }
      }
      return ctx.reply(`✦ Video\n${out.join("\n")}`);
    }

    // ---------- panggilan keluar (audio / video, satu atau banyak target, atau grup) ----------
    const wantsHelp = args[0] && /^(help|bantuan|\?)$/i.test(args[0]);
    const videoCall =
      ["vcall", "videocall"].includes(command) || args.some(a => VIDEO_WORDS.test(a));
    const groupCall =
      ["gcall", "groupcall"].includes(command) || args.some(a => /^(grup|group)$/i.test(a));
    const auto = args.some(a => /^auto$/i.test(a));
    const loop = args.some(a => /^loop$/i.test(a));
    const urls = args.filter(a => /^https?:\/\//i.test(a));
    const mentioned = (ctx.mentionedJid || []).map(j => num(j).replace(/\D/g, ""));
    const numbers = args
      .filter(a => !/^https?:/i.test(a) && /^\+?\d[\d\s-]{4,}$/.test(a))
      .map(a => a.replace(/\D/g, ""));
    const wantsMe =
      command === "joincall" ||
      args.some(a => ME_WORDS.test(a)) ||
      (!numbers.length && !mentioned.length && !groupCall && Boolean(ctx.quoted));
    const targets = [
      ...new Set([...(wantsMe ? [ctx.senderNumber] : []), ...numbers, ...mentioned])
    ].filter(Boolean);

    if (wantsHelp || (!targets.length && !groupCall)) {
      return panel({
        title: "V O I P  C A L L",
        body:
          `Bot menelepon kamu atau orang lain — suara *dan video*, bisa banyak panggilan sekaligus.\n\n` +
          `• \`${p}call me\` — telepon kamu (suara)\n` +
          `• \`${p}vcall me\` — video call ke kamu\n` +
          `• \`${p}call 628xxx 628yyy @tag\` — banyak target sekaligus\n` +
          `• \`${p}gcall [video]\` — panggilan grup (di dalam grup)\n` +
          `• Balas video/gambar/audio + \`${p}vcall me\` — diputar saat tersambung\n` +
          `• Opsi: \`auto\` (tutup setelah selesai), \`loop\`, tautan media\n\n` +
          `Kontrol: \`${p}voiplist\`, \`${p}voipjoin|voipleave|voipend|voipsilent <id|all>\`, \`${p}voipvideo on|off|accept|reject <id>\``,
        buttons: [
          ["📞 Call Suara", `${p}call me`],
          ["🎥 Video Call", `${p}vcall me`],
          ["📋 Daftar", `${p}voiplist`]
        ]
      });
    }

    // siapkan media (audio/video/gambar) sekali untuk semua panggilan
    const tempFiles = [];
    const audioQueue = [];
    let videoFile = null;
    try {
      if (ctx.quoted) {
        const q = await downloadQuotedMedia(ctx.quoted).catch(() => null);
        if (q) {
          tempFiles.push(q.file);
          if (q.kind === "audio") audioQueue.push(q.file);
          else {
            videoFile = q.file;
            if (q.kind === "video") audioQueue.push(q.file); // audio dari video ikut diputar
          }
        }
      }
      for (const u of urls) {
        const f = await fetchToTemp(u);
        tempFiles.push(f);
        if (IMAGE_EXT_RE.test(u)) videoFile = f;
        else if (VIDEO_EXT_RE.test(u)) {
          videoFile = videoFile || f;
          audioQueue.push(f);
        } else audioQueue.push(f);
      }
    } catch (e) {
      tempFiles.forEach(f => fs.rm(f, { force: true }, () => {}));
      return ctx.reply(`❌ Gagal menyiapkan media: ${e?.message || e}`);
    }
    const hasVideoMedia = Boolean(videoFile);
    const asVideo = videoCall || hasVideoMedia;
    // daftar panggilan yang akan dibuat
    const plans = [];
    if (groupCall) {
      if (!ctx.isGroup) {
        tempFiles.forEach(f => fs.rm(f, { force: true }, () => {}));
        return ctx.reply("✦ Panggilan grup hanya bisa dimulai dari dalam grup.");
      }
      plans.push({ kind: "group", label: `grup ${num(chatId)}` });
    }
    for (const t of targets) plans.push({ kind: "peer", target: t, label: t });

    let remaining = plans.length;
    function planDone() {
      if (--remaining <= 0) tempFiles.forEach(f => fs.rm(f, { force: true }, () => {}));
    }

    const results = [];
    for (const plan of plans) {
      const session = { callId: null, chatId, target: plan.label, video: null, cleanup() {} };
      const handlers = [];
      let finished = false;
      function on(ev, fn) {
        sock.client.on(ev, fn);
        handlers.push([ev, fn]);
      }
      session.cleanup = () => {
        if (finished) return;
        finished = true;
        for (const [ev, fn] of handlers) sock.client.off(ev, fn);
        try {
          session.video?.stop();
        } catch {}
        planDone();
      };
      try {
        let offer;
        if (plan.kind === "group") {
          const meta = await sock.groupMetadata(chatId);
          const me = num(sock.user?.id || sock.client?.deviceJid || "");
          const participants = (meta?.participants || [])
            .map(x => x.lid || x.id)
            .filter(j => j && num(j) !== me)
            .slice(0, 31)
            .map(jid => ({ jid }));
          if (!participants.length) throw new Error("tidak ada peserta grup yang bisa dihubungi");
          offer = { groupJid: chatId, participants, isVideo: asVideo };
        } else offer = { peerJid: `${plan.target}@s.whatsapp.net`, isVideo: asVideo };
        session.callId = await voip.startCall(offer);
        sessions.set(session.callId, session);
        results.push(`✓ \`${short(session.callId)}\` ${asVideo ? "🎥" : "🎙"} ${plan.label}`);

        let idx = 0;
        async function playNext() {
          if (!audioQueue.length) return;
          if (idx >= audioQueue.length) {
            if (loop) idx = 0;
            else {
              if (auto && !asVideo) await voip.endCall(session.callId).catch(() => {});
              return;
            }
          }
          await safe(() => voip.loadAudio(session.callId, audioQueue[idx++]), "audio");
        }
        function mine(c) {
          return c?.callId === session.callId;
        }
        let notified = "";
        on("voip_call_state", call => {
          if (!mine(call)) return;
          const st = call.stateData?.state;
          if (st === notified) return;
          notified = st;
          if (st !== "active") return;
          panel({
            title: "TERHUBUNG",
            body: `✅ ${asVideo ? "Video call" : "Panggilan"} dengan *${plan.label}* tersambung.`,
            buttons: controlButtons(p, session.callId)
          });
          if (asVideo && !session.video)
            session.video = startVideoFeed({
              feed: (d, ts) => voip.feedLiveVideo(session.callId, d, ts),
              file: videoFile,
              fps: Number(app.config?.voipVideo?.fps) || 15,
              width: Number(app.config?.voipVideo?.width) || 480,
              loop: loop || !videoFile,
              onEnd: err => {
                if (err) console.log("[ VOIP ] sumber video berhenti:", err?.message || err);
                else if (auto && !loop) voip.endCall(session.callId).catch(() => {});
              }
            });
        });
        on("voip_call_outbound_audio_finished", call => {
          if (mine(call)) playNext();
        });
        on("voip_call_ended", call => {
          if (!mine(call)) return;
          const reason = call.stateData?.endReason;
          sessions.delete(session.callId);
          session.cleanup();
          const text =
            reason === "declined"
              ? `Panggilan ke *${plan.label}* ditolak.`
              : reason === "timeout"
                ? `Panggilan ke *${plan.label}* tidak diangkat.`
                : `Panggilan ke *${plan.label}* berakhir${reason ? ` (${reason})` : ""}.`;
          panel({
            title: "PANGGILAN BERAKHIR",
            body: text,
            buttons: [
              [
                asVideo ? "🎥 Video Call Lagi" : "📞 Call Lagi",
                `${p}${asVideo ? "vcall" : "call"} ${plan.kind === "group" ? "grup" : plan.target === ctx.senderNumber ? "me" : plan.target}`
              ]
            ]
          });
        });
        on("voip_call_error", e => {
          if (e?.call && !mine(e.call)) return;
          sock
            .sendMessage(chatId, { text: `Call error: ${e?.error?.message || e?.message || e}` })
            .catch(() => {});
        });
        if (audioQueue.length) await playNext();
      } catch (e) {
        console.error("[ VOIP ] error:", e);
        if (session.callId) sessions.delete(session.callId);
        session.cleanup();
        results.push(`✗ ${plan.label}: ${e?.message || e}`);
      }
    }
    const okCount = results.filter(r => r.startsWith("✓")).length;
    return panel({
      title: okCount ? "MEMANGGIL" : "GAGAL MEMANGGIL",
      body:
        `${asVideo ? "🎥 Video" : "📞 Suara"} · ${okCount}/${plans.length} panggilan\n${results.join("\n")}` +
        (okCount ? "\nAngkat telepon di WhatsApp." : ""),
      buttons: okCount
        ? [
            ["📋 Daftar", `${p}voiplist`],
            ["📴 Akhiri Semua", `${p}voipend all`]
          ]
        : [["🔁 Coba Lagi", `${p}${asVideo ? "vcall" : "call"} me`]]
    });
  }
};
