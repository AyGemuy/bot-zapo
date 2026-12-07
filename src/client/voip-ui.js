import chalk from "chalk";

import { app } from "@/core/state.js";
import { Button } from "./msg-builder.js";

// UI panggilan (VoIP): panel tombol interaktif + notifikasi panggilan masuk ke owner.

function FOOTER() {
  return app.config?.footer || app.config?.watermark || "– Wudysoft • Multi-Device";
}
function digits(s) {
  return String(s || "").replace(/\D/g, "");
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

export { sendCallPanel, attachVoipUI };
