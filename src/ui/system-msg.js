// Semua pesan sistem (config.msg: admin, group, owner, premium, …) dikirim lewat SATU jalur:
// teks mengikuti bentuk pesan aktif (.tema) + tombol IN-APP asli (inapp_signup, params "{}") dan tombol kontekstual mendatar.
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

/** tombol kontekstual per jenis pesan (maks 2, selalu mendatar) */
function contextual(key, P, again) {
  const menu = `Menu|${P}menu`;
  return (
    {
      premium: [`Hubungi Owner|${P}owner`, menu],
      unreg: [`Daftar|${P}register`, menu],
      botAdmin: again ? [`Cek Ulang|${again}`, menu] : [menu],
      limit: [`Cek Limit|${P}limit`, `Hubungi Owner|${P}owner`]
    }[key] ?? [menu]
  );
}

/** kirim pesan sistem; bila tombol gagal terkirim → teks biasa */
async function sendSystem(ctx, key, vars = {}) {
  const P = ctx.prefix || ".";
  const text = brand.botMsg(key, { prefix: P, ...vars });
  if (key === "wait" || key === "success") return ctx.reply(text);
  const again = ctx.cmd ? `${P}${ctx.cmd}${ctx.query ? " " + ctx.query : ""}`.slice(0, 200) : "";
  const mentions = ctx.sender ? [ctx.sender] : [];
  const buttons = [{ name: "" }, ...contextual(key, P, again)]; // { name: "" } di depan = susunan mendatar
  try {
    // opsi `inapp` memasang tombol in-app asli (addInApp) tanpa melewati pelipat/pembersih tombol biasa
    return await ctx.send.cta(text, brand.brandFooter(), buttons, { inapp: true, mentions, rawButtons: false });
  } catch {
    try {
      return await ctx.reply(text, { footer: brand.brandFooter(), interactiveButtons: buttons, mentions });
    } catch {
      return ctx.reply(text, { mentions }).catch(() => null);
    }
  }
}

export { sendSystem, TITLES };
