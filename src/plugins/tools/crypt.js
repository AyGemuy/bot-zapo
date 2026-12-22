// Perkakas kripto ringan (murni lokal, node:crypto): hash, base64, uuid, password acak, decode JWT.
import crypto from "node:crypto";

const ALGO = { md5: "md5", sha1: "sha1", sha256: "sha256", sha512: "sha512" };
const b64u = s => Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");

export default {
  name: "crypt",
  aliases: ["hash", "b64", "base64", "uuid", "genpass", "jwt"],
  description: "Hash/Base64/UUID/password/JWT: .hash sha256 teks · .b64 enc|dec teks · .uuid · .genpass 20 · .jwt <token>",
  example: ".hash sha256 halo",
  category: "Tools",
  async execute({ ctx, query }) {
    const alias = String(ctx.cmd ?? "crypt").toLowerCase();
    const sub = alias === "crypt" ? String(ctx.arg(0)).toLowerCase() : alias;
    const rest = (alias === "crypt" ? ctx.args.slice(1) : ctx.args).join(" ") || ctx.quoted?.text || "";
    if (sub === "uuid") return ctx.reply("`" + crypto.randomUUID() + "`");
    if (sub === "genpass" || sub === "pass") {
      const n = Math.min(64, Math.max(8, Number(ctx.args.at(-1)) || 16));
      const set = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_";
      let p = "";
      while (p.length < n) p += set[crypto.randomInt(set.length)];
      return ctx.reply(`🔐 Password acak (${n} karakter)\n\`${p}\`\n\n_Dibuat lokal, tidak disimpan._`);
    }
    if (sub === "hash") {
      const [algo, ...t] = (alias === "crypt" ? ctx.args.slice(1) : ctx.args);
      const a = ALGO[String(algo).toLowerCase()];
      const text = t.join(" ") || ctx.quoted?.text;
      if (!a || !text) return ctx.usage(`.hash <${Object.keys(ALGO).join("|")}> <teks>`);
      return ctx.reply(`*${a.toUpperCase()}*\n\`${crypto.createHash(a).update(text).digest("hex")}\``);
    }
    if (sub === "b64" || sub === "base64") {
      const [mode, ...t] = rest.split(/\s+/);
      const text = t.join(" ");
      if (/^(enc|encode|e)$/i.test(mode) && text) return ctx.reply("`" + Buffer.from(text).toString("base64") + "`");
      if (/^(dec|decode|d)$/i.test(mode) && text) {
        const out = Buffer.from(text, "base64").toString("utf8");
        return ctx.reply(/\uFFFD/.test(out) ? "Bukan Base64 teks yang valid." : out);
      }
      return ctx.usage(".b64 enc <teks> | .b64 dec <base64>");
    }
    if (sub === "jwt") {
      const parts = rest.trim().split(".");
      if (parts.length < 2) return ctx.usage(".jwt <token>");
      try {
        const h = JSON.parse(b64u(parts[0]));
        const p = JSON.parse(b64u(parts[1]));
        const exp = p.exp ? `\n*Kedaluwarsa* : ${new Date(p.exp * 1e3).toLocaleString("id-ID")} ${p.exp * 1e3 < Date.now() ? "(sudah lewat)" : "(masih berlaku)"}` : "";
        return ctx.reply(`*Header*\n\`\`\`${JSON.stringify(h, null, 2)}\`\`\`\n*Payload*\n\`\`\`${JSON.stringify(p, null, 2)}\`\`\`${exp}\n\n_Tanda tangan tidak diverifikasi._`);
      } catch {
        return ctx.fail("Token JWT tidak valid.");
      }
    }
    return ctx.usage(".hash | .b64 | .uuid | .genpass | .jwt — contoh: .crypt hash sha256 halo");
  }
};
