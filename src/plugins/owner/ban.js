import { saveDB } from "@/helper/utils/util.js";

// Ban / unban PENGGUNA secara global (berbeda dari banchat yang per-chat).
import * as tools from "@/helper/utils/tools.js";

export default {
  name: "ban",
  aliases: ["unban", "banuser", "unbanuser"],
  description: "Blokir / buka blokir pengguna dari bot (reply, mention, atau nomor)",
  category: "Owner",
  owner: true,
  example: ".ban @user alasan | .unban @user | .ban list",
  async execute({ ctx, app }) {
    const cmd = String(ctx.cmd || "").toLowerCase();
    const unban = cmd.startsWith("unban");
    const P = ctx.prefix || ".";
    if (String(ctx.args?.[0] ?? "").toLowerCase() === "list") {
      const rows = Object.entries(app.db.user || {}).filter(([, u]) => u?.banned === true);
      if (!rows.length) return ctx.info("Tidak ada pengguna yang diban.");
      const fields = rows
        .slice(0, 50)
        .map(([j, u], i) => [`${i + 1}. +${j.split("@")[0]}`, u.banReason || "-"]);
      try {
        return await ctx.send.card({
          title: `🚫 Pengguna diban (${rows.length})`,
          fields,
          footer: `Buka blokir: ${P}unban @user`
        });
      } catch (e) {
        console.error("[BAN] card gagal:", e);
        return ctx.answer(fields.map(([k, v]) => `${k} — ${v}`).join("\n"), {
          title: `Pengguna diban (${rows.length})`
        });
      }
    }
    const jid = ctx.target({ self: false });
    if (!jid) return ctx.usage(`${P}${unban ? "unban" : "ban"} @user${unban ? "" : " [alasan]"}`);
    const num = jid.split("@")[0];
    const owners = (app.config?.owner || []).map(String);
    if (!unban && (owners.includes(num) || (jid === ctx.sender && ctx.isOwner)))
      return ctx.fail("Owner tidak bisa diban.");
    tools.ensureUser(jid, num);
    const u = (app.db.user[jid] ||= {});
    if (unban) {
      if (u.banned !== true) return ctx.info(`@${num} tidak sedang diban.`, { mentions: [jid] });
      u.banned = false;
      u.banReason = "";
    } else {
      const reason = (ctx.query || "").replace(/@?\d{8,16}/g, "").trim();
      u.banned = true;
      u.banReason = reason || "Melanggar aturan penggunaan bot.";
    }
    saveDB();
    return ctx.ok(unban ? `@${num} dibuka blokirnya.` : `@${num} diban dari bot.`, {
      mentions: [jid]
    });
  }
};
