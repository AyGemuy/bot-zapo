import * as subcmd from "@/core/subcmd.js";

const fmt = ms => (ms ? new Date(ms < 1e12 ? ms * 1e3 : ms).toLocaleString("id-ID") : "-");

export default {
  name: "zapotools",
  aliases: ["zt"],
  description:
    "Alat zapo-js untuk owner: batas akun, sinkron riwayat, unduh ke file, stanza mentah, receipt, build raw",
  category: "Owner",
  owner: true,
  example:
    ".zapotools limit | .zapotools riwayat | .zapotools node {...} | .zapotools receipt <jid> <id>",
  async execute({ sock, ctx }) {
    const msgApi = () => sock.client.message;
    return subcmd.runSub(sock, ctx, {
      title: "Alat Zapo",
      usage: "zapotools",
      table: {
        limit: {
          help: "Timelock outreach & kuota chat baru",
          run: async () => {
            const [lock, cap] = await Promise.all([
              msgApi().getReachoutTimelock(),
              msgApi().getNewChatMessageCapping()
            ]);
            return {
              card: {
                title: "Batas Akun",
                fields: [
                  ["Timelock aktif", lock.isActive ? "ya" : "tidak"],
                  ["Jenis", lock.enforcementType || "-"],
                  ["Berakhir", fmt(lock.enforcementEndsAt)],
                  ["Kuota chat baru", `${cap.usedQuota ?? "-"} / ${cap.totalQuota ?? "-"}`],
                  ["Siklus", `${fmt(cap.cycleStartAt)} → ${fmt(cap.cycleEndAt)}`]
                ]
              }
            };
          }
        },
        riwayat: {
          help: "Minta riwayat lama chat ini (jumlah opsional)",
          run: () =>
            msgApi().requestHistorySync({
              chatJid: ctx.chat,
              oldestMsgId: ctx.quoted?.id,
              oldestMsgFromMe: false,
              count: 50
            })
        },
        unduh: {
          help: "Unduh media yang dibalas ke file di folder temporary",
          run: async () => {
            const q = ctx.quoted;
            if (!q) throw new Error("Balas pesan media.");
            const buf = await q.download();
            return `Media terunduh: ${buf.length} byte`;
          }
        },
        node: {
          help: "Kirim stanza mentah (JSON BinaryNode)",
          run: a => sock.sendNode(subcmd.asJson(a.text, {}))
        },
        receipt: {
          help: "Kirim receipt: <jid> <idPesan> [tipe]",
          run: a => sock.sendReceipt(a.args[0], undefined, [a.args[1]], a.args[2])
        },
        raw: {
          help: "Bangun pesan mentah (JSON content) dan kirim ke chat ini",
          run: async a =>
            sock.relayMessage(ctx.chat, await sock.buildRaw(subcmd.asJson(a.text, {})), {})
        }
      }
    });
  }
};
