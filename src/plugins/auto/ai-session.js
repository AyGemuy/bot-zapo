// Lanjutkan obrolan AI dengan membalas jawabannya (tanpa mengetik perintah).
import * as session from "@/api/ai-session.js";
import { callApi } from "@/api/wudysoft.js";
import { saveDB } from "@/helper/utils/util.js";

const busy = new Set(); // satu permintaan berjalan per orang per chat

export default {
  name: "aisessionreply",
  description: "Melanjutkan sesi AI saat jawabannya dibalas",
  category: "Auto",
  hidden: true,
  before({ msg, ctx, isOwner, isPremium }) {
    if (msg?.key?.fromMe || ctx?.isFromMe || !ctx?.quoted) return false;
    const text = String(ctx.text || ctx.body || "").trim();
    if (!text) return false; // bentrok dengan perintah sudah diatur handler (commandWins)
    const chat = ctx.id ?? ctx.chat;
    const found =
      session.findByReply(chat, ctx.quoted.id, ctx.quoted.text) ??
      (ctx.quoted.fromMe ? session.fromTitle(chat, ctx.sender, ctx.quoted.text) : null);
    if (!found) return false;
    const key = `${chat}|${ctx.sender}`;
    if (busy.has(key)) return true;
    // batas harian sama seperti memakai perintahnya
    const user = app.db?.user?.[ctx.sender];
    if (!isOwner && !isPremium && user) {
      if ((user.limit ?? 0) <= 0) {
        ctx.reply("Limit kamu habis.").catch(() => {});
        return true;
      }
      user.limit -= 1;
      saveDB();
    }
    busy.add(key);
    // anggota lain yang membalas mendapat salinan sesi miliknya sendiri
    const own =
      found.sender === ctx.sender
        ? found
        : { ...found, sender: ctx.sender, history: [...found.history], ids: [], ref: { ...found.ref } };
    // balasan ke pesan AI yang bukan yang terakhir → beri tahu balas pesan terbaru
    const latestId = found.ids.at(-1);
    const stale = Boolean(latestId) && Boolean(ctx.quoted?.id) && ctx.quoted.id !== latestId;
    // tidak ditunggu: hook before dibatasi 2 detik, jawaban AI bisa lebih lama
    callApi(ctx, found.spec, { text, session: own, stale })
      .catch(e => console.error("[ai-session]", e?.message || e))
      .finally(() => busy.delete(key));
    return true;
  }
};
