import * as vault from "@/db/vault.js";

const fmt = b =>
  b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
const ago = t => {
  const s = Math.floor((Date.now() - t) / 1e3);
  return s < 60
    ? `${s} dtk`
    : s < 3600
      ? `${Math.floor(s / 60)} mnt`
      : s < 86400
        ? `${Math.floor(s / 3600)} jam`
        : `${Math.floor(s / 86400)} hari`;
};

export default {
  name: "vault",
  aliases: ["vo", "voarsip", "arsipvo"],
  description: "Arsip View Once otomatis: .vault [list|get <no/id>|del <no/id>|clear|status]",
  category: "Owner",
  owner: true,
  example: ".vault list",
  async execute({ sock, ctx, msg, prefix }) {
    const sub = (ctx.arg(0, "list") || "list").toLowerCase();
    const items = vault.vaultList();
    const pick = () => {
      const k = ctx.arg(1);
      return /^\d+$/.test(k) && Number(k) <= items.length
        ? items[Number(k) - 1]
        : vault.vaultGet(k);
    };
    if (sub === "status") {
      const s = vault.vaultStats();
      return ctx.card({
        title: "🗄️ Vault View Once",
        fields: [
          ["Status", s.enabled ? "Aktif" : "Mati"],
          ["Tersimpan", `${s.count} media (${fmt(s.bytes)})`],
          ["Store pesan", `${s.messages} pesan`],
          ["Batas", `${s.limits.maxItems} item · ${s.limits.maxMB} MB · ${s.limits.ttlDays} hari`]
        ]
      });
    }
    if (sub === "clear") return ctx.ok(`${vault.vaultClear()} item dihapus dari vault.`);
    if (sub === "get" || sub === "del") {
      const m = pick();
      if (!m) return ctx.fail(`Item tidak ditemukan. Lihat daftar: ${prefix}vault list`);
      if (sub === "del")
        return ctx.ok(vault.vaultRemove(m.id) ? "Item dihapus." : "Gagal menghapus.");
      const r = vault.vaultRead(m.id);
      if (!r) return ctx.fail("Berkas media hilang dari disk.");
      const content = {
        [m.type]: r.buffer,
        caption: m.caption || `${m.type} dari ${m.pushName || m.sender.split("@")[0]}`
      };
      if (m.mimetype) content.mimetype = m.mimetype;
      if (m.type === "audio") content.ptt = Boolean(m.ptt);
      return sock.sendMessage(ctx.chat || ctx.id, content, { quoted: msg });
    }
    if (!items.length)
      return ctx.info("Vault kosong. View Once yang masuk ke bot akan tersimpan otomatis.");
    const lines = items
      .slice(0, 25)
      .map(
        (m, i) =>
          `${i + 1}. ${m.type === "image" ? "🖼️" : m.type === "video" ? "🎬" : "🎧"} ${m.pushName || m.sender.split("@")[0]} · ${fmt(m.size)} · ${ago(m.time)} lalu`
      );
    return ctx.ok(
      `*Vault View Once* (${items.length})\n${lines.join("\n")}\n\n_Ambil:_ ${prefix}vault get <no>  ·  _Hapus:_ ${prefix}vault del <no>`
    );
  }
};
