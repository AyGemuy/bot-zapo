// Semua pesan sistem (config.msg: admin, group, owner, premium, …) dikirim lewat SATU jalur:
// teks mengikuti bentuk pesan aktif (.tema) + tombol IN-APP asli (inapp_signup, params "{}") saja.
// Tombol in-app BUKAN quick_reply: tidak punya display_text/id, jadi tidak boleh dilipat, dibersihkan labelnya, atau dijadikan daftar.
import * as brand from "@/ui/brand.js";

const TITLES = {
  owner: "OWNER ONLY",
  premium: "PREMIUM ONLY",
  unreg: "REGISTRATION",
  group: "GROUP ONLY",
  private: "PRIVATE ONLY",
  admin: "ADMIN ONLY",
  botAdmin: "BOT NOT ADMIN",
  nsfw: "NSFW RESTRICTION",
  limit: "LIMIT EXCEEDED"
};

/** kirim pesan sistem; bila tombol gagal terkirim → teks biasa */
async function sendSystem(ctx, key, vars = {}) {
  const P = ctx.prefix || ".";
  const text = brand.botMsg(key, { prefix: P, ...vars });
  if (key === "wait" || key === "success") return ctx.reply(text);
  const mentions = ctx.sender ? [ctx.sender] : [];
  try {
    // hanya tombol in-app asli (inapp_signup); tidak ada tombol balasan biasa
    return await ctx.send.cta(text, brand.brandFooter(), [], { inapp: true, mentions });
  } catch {
    return ctx.reply(text, { mentions }).catch(() => null);
  }
}

export { sendSystem, TITLES };
