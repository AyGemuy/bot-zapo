// Semua pesan sistem (config.msg: admin, group, owner, premium, …) dikirim lewat SATU jalur:
// teks mengikuti bentuk pesan aktif (.tema) + tombol in-app (inapp_signup) dan tombol kontekstual.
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

function buttons(key, P, again) {
  const menu = `📋 Menu|${P}menu`;
  const signup = {
    name: "inapp_signup",
    buttonParamsJson: JSON.stringify({ display_text: "Daftar", id: `${P}register` })
  };
  const extra =
    {
      premium: [`👤 Hubungi Owner|${P}owner`, menu],
      unreg: [`📝 Daftar|${P}register`, menu],
      botAdmin: again ? [`🔄 Cek Ulang|${again}`, menu] : [menu],
      limit: [`📊 Cek Limit|${P}limit`, `👤 Hubungi Owner|${P}owner`]
    }[key] ?? [menu];
  return [signup, ...extra];
}

/** kirim pesan sistem; bila tombol gagal terkirim → teks biasa */
async function sendSystem(ctx, key, vars = {}) {
  const P = ctx.prefix || ".";
  const text = brand.botMsg(key, { prefix: P, ...vars });
  if (key === "wait" || key === "success") return ctx.reply(text);
  const again = ctx.cmd ? `${P}${ctx.cmd}${ctx.query ? " " + ctx.query : ""}`.slice(0, 200) : "";
  const mentions = ctx.sender ? [ctx.sender] : [];
  try {
    return await ctx.reply(text, { footer: brand.brandFooter(), interactiveButtons: buttons(key, P, again), mentions });
  } catch {
    return ctx.reply(text, { mentions }).catch(() => null);
  }
}

export { sendSystem, TITLES };
