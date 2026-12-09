import { spawn } from "node:child_process";
import chalk from "chalk";
import { Button } from "@/client/msg-builder.js";
import { app } from "@/core/state.js";
import * as ffmpegMod from "@/media/ffmpeg.js";

// Sumber video untuk panggilan video (@zapo-js/voip): ffmpeg → H.264 Annex-B → access unit → voip.feedLiveVideo().
// Terpisah dari plugin agar bisa diuji tanpa WhatsApp. Sumber: file video, gambar diam, atau latar polos bila kosong.

const IMG_RE = /\.(jpe?g|png|webp|gif|bmp)$/i;

// UI panggilan (VoIP): panel tombol interaktif + notifikasi panggilan masuk ke owner.

function FOOTER() {
  return app.config?.footer || app.config?.watermark || "– Wudysoft • Multi-Device";
}

function digits(s) {
  return String(s || "").replaceAll(/\D/g, "");
}

/** Kirim panel tombol. buttons: [[teks, id], ...] (id dijalankan sebagai perintah saat ditekan). */
async function sendCallPanel(
  sock,
  jid,
  { title = "V O I P  C A L L", body = "", buttons = [], quoted } = {}
) {
  try {
    const b = new Button(sock);
    b.setTitle(title);
    b.setBody(body);
    b.setFooter(FOOTER());
    for (const [text, id] of buttons) b.addReply(text, id);
    return await b.send(jid, quoted ? { quoted } : {});
  } catch (e) {
    console.log(chalk.yellow("[voip-ui] panel tombol gagal, kirim teks biasa:"), e?.message || e);
    const hint = buttons.map(([t, id]) => `• ${t} → ketik \`${id}\``).join("\n");
    return sock
      .sendMessage(
        jid,
        { text: `*${title}*\n\n${body}${hint ? `\n\n${hint}` : ""}` },
        quoted ? { quoted } : {}
      )
      .catch(() => null);
  }
}

function ownerJids() {
  return (Array.isArray(app.config?.owner) ? app.config.owner : [app.config?.owner])
    .filter(Boolean)
    .map(n => `${digits(n)}@s.whatsapp.net`);
}

function who(call) {
  return digits((call.callCreator || call.peerJid || "").split("@")[0]) || "?";
}

function kind(call) {
  return `${call.groupJid || call.isGroupCall ? "grup " : ""}${call.mediaType === "video" ? "video" : "suara"}`;
}

/** Notifikasi panggilan masuk (owner) + opsi auto-jawab (app.config.voipAutoAnswer). Dipasang sekali pada client utama. */
function attachVoipUI(sock) {
  const client = sock.client;
  if (!client?.voip || sock._voipUi) return;
  sock._voipUi = true;
  function p() {
    return Array.isArray(app.config?.prefix)
      ? app.config.prefix[0]
      : typeof app.config?.prefix === "string"
        ? app.config.prefix
        : ".";
  }

  client.on("voip_call_incoming", async call => {
    try {
      if (app.config?.anticall) return; // anticall menolak panggilan; jangan bentrok
      if (app.config?.voipAutoAnswer && !call.groupJid) {
        await client.voip.acceptCall(call.callId).catch(() => {});
        return;
      }
      const id = call.callId.slice(0, 10);
      const buttons =
        call.groupJid || call.isGroupCall
          ? [
              ["🔗 Join Call", `${p()}voipjoin ${id}`],
              ["✅ Jawab", `${p()}voipanswer ${id}`],
              ["❌ Tolak", `${p()}voipreject ${id}`]
            ]
          : [
              ["✅ Jawab", `${p()}voipanswer ${id}`],
              ["❌ Tolak", `${p()}voipreject ${id}`]
            ];
      for (const jid of ownerJids()) {
        await sendCallPanel(sock, jid, {
          title: "PANGGILAN MASUK",
          body: `📞 Panggilan ${kind(call)} dari *${who(call)}*\nTekan tombol di bawah untuk menanggapi.`,
          buttons
        });
      }
    } catch (e) {
      console.log(chalk.yellow("[voip-ui] notifikasi gagal:"), e?.message || e);
    }
  });

  // Peer meminta mengubah panggilan suara jadi video (1:1 = UpgradeRequestV2 / grup = UpgradeRequest)
  client.on("voip_call_peer_video_state", async (call, change) => {
    try {
      if (![3, 11].includes(change?.state)) return;
      if (app.config?.voipAutoAnswer) {
        await client.voip.acceptVideoUpgrade(call.callId).catch(() => {});
        return;
      }
      const id = call.callId.slice(0, 10);
      for (const jid of ownerJids()) {
        await sendCallPanel(sock, jid, {
          title: "PERMINTAAN VIDEO",
          body: `🎥 *${who(call)}* meminta mengubah panggilan menjadi video.`,
          buttons: [
            ["✅ Terima", `${p()}voipvideo accept ${id}`],
            ["❌ Tolak", `${p()}voipvideo reject ${id}`]
          ]
        });
      }
    } catch (e) {
      console.log(chalk.yellow("[voip-ui] permintaan video gagal:"), e?.message || e);
    }
  });

  // Panggilan grup yang terlewat/ditolak masih bisa di-join selama berlangsung
  client.on("voip_call_ended", async call => {
    try {
      if (call.direction !== "incoming" || !(call.groupJid || call.isGroupCall)) return;
      const r = call.stateData?.endReason;
      if (r !== "timeout" && r !== "declined") return;
      const id = call.callId.slice(0, 10);
      for (const jid of ownerJids()) {
        await sendCallPanel(sock, jid, {
          title: "PANGGILAN GRUP TERLEWAT",
          body: `Panggilan ${kind(call)} dari *${who(call)}* belum berakhir untuk peserta lain.\nTekan *Join Call* untuk bergabung.`,
          buttons: [["🔗 Join Call", `${p()}voipjoin ${id}`]]
        });
      }
    } catch {}
  });
}

/** Pemisah access unit Annex-B: tiap AUD (NAL tipe 9) memulai unit baru. Mengembalikan { units, rest }. */
function splitAccessUnits(buf) {
  const starts = [];
  for (let i = 0; i + 4 < buf.length; i++) {
    if (buf[i] !== 0 || buf[i + 1] !== 0) continue;
    const three = buf[i + 2] === 1;
    const four = buf[i + 2] === 0 && buf[i + 3] === 1;
    if (!three && !four) continue;
    const nalAt = i + (three ? 3 : 4);
    if (nalAt >= buf.length) break;
    if ((buf[nalAt] & 0x1f) === 9) starts.push(i);
    i = nalAt;
  }
  const units = [];
  for (let k = 0; k + 1 < starts.length; k++) units.push(buf.subarray(starts[k], starts[k + 1]));
  const rest = starts.length ? buf.subarray(starts.at(-1)) : buf;
  return { units, rest };
}

/** Argumen ffmpeg: keluaran H.264 baseline, AUD + SPS/PPS di tiap keyframe, tanpa B-frame (latensi rendah). */
function buildFfmpegArgs({ file, fps = 15, width = 480, loop = false, realtime = true } = {}) {
  const w = Math.max(160, Math.min(1280, Math.round(width / 2) * 2));
  const vf = `scale=${w}:-2:force_original_aspect_ratio=decrease,fps=${fps},format=yuv420p`;
  const src = !file
    ? [
        "-f",
        "lavfi",
        "-i",
        `gradients=s=${w}x${Math.round((w * 9) / 16 / 2) * 2}:r=${fps}:speed=0.02`
      ]
    : IMG_RE.test(file)
      ? ["-loop", "1", "-framerate", String(fps), "-i", file]
      : [...(loop ? ["-stream_loop", "-1"] : []), "-i", file];
  return [
    "-hide_banner",
    "-loglevel",
    "error",
    ...(realtime ? ["-re"] : []),
    ...src,
    "-an",
    "-vf",
    vf,
    "-c:v",
    "libx264",
    "-preset",
    "ultrafast",
    "-tune",
    "zerolatency",
    "-profile:v",
    "baseline",
    "-bf",
    "0",
    "-g",
    String(fps * 2),
    "-x264-params",
    "aud=1:repeat-headers=1",
    "-f",
    "h264",
    "pipe:1"
  ];
}

/**
 * Mulai mengirim video ke panggilan. Mengembalikan { stop(), stats() }.
 * feed(data, timestampUs) → jumlah paket terkirim; dipakai apa adanya dari voip.feedLiveVideo.
 */
function startVideoFeed({
  feed,
  file,
  fps = 15,
  width = 480,
  loop = false,
  onEnd,
  ffmpeg = ffmpegMod.ffmpegPathSync()
} = {}) {
  let proc = null,
    rest = Buffer.alloc(0),
    frames = 0,
    sent = 0,
    stopped = false;
  try {
    proc = spawn(ffmpeg, buildFfmpegArgs({ file, fps, width, loop }), {
      stdio: ["ignore", "pipe", "pipe"]
    });
  } catch (e) {
    console.log(chalk.yellow("[ VOIP ] ffmpeg video gagal dijalankan:"), e?.message || e);
    onEnd?.(e);
    return { stop() {}, stats: () => ({ frames: 0, sent: 0 }) };
  }
  proc.stdout.on("data", chunk => {
    if (stopped) return;
    try {
      rest = Buffer.concat([rest, chunk]);
      const r = splitAccessUnits(rest);
      rest = Buffer.from(r.rest);
      for (const u of r.units) {
        const ts = Math.round((frames++ * 1e6) / fps);
        try {
          if (feed(new Uint8Array(u), ts) > 0) sent++;
        } catch {}
      }
    } catch (e) {
      console.log(chalk.yellow("[ VOIP ] video feed:"), e?.message || e);
    }
  });
  proc.stderr.on("data", d => {
    const t = String(d).trim();
    if (t) console.log(chalk.yellow("[ VOIP ] ffmpeg:"), t.split("\n")[0]);
  });
  proc.on("error", e => {
    stopped = true;
    onEnd?.(e);
  });
  proc.on("close", () => {
    try {
      if (!stopped && rest.length > 5)
        feed(new Uint8Array(rest), Math.round((frames++ * 1e6) / fps)); // unit terakhir
    } catch {}
    const was = stopped;
    stopped = true;
    if (!was) onEnd?.(null);
  });
  return {
    stop() {
      stopped = true;
      try {
        proc.kill("SIGKILL");
      } catch {}
    },
    stats: () => ({ frames, sent })
  };
}

export { sendCallPanel, attachVoipUI, splitAccessUnits, buildFfmpegArgs, startVideoFeed };
