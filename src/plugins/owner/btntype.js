// Tipe tombol per perintah: .btntype <list|type|legacy|cta|reset> <perintah> · .btntype (lihat daftar)
import { saveDB } from "@/helper/utils/util.js";

const DESC = {
  list: "satu daftar pilihan (single_select)",
  type: "sesuai tipe yang ditulis plugin (balasan/URL/salin/daftar)",
  legacy: "tombol balasan asli (buttonsMessage, maks 3)",
  cta: "interactiveMessage (balasan/URL/salin/daftar)"
};

export default {
  name: "btntype",
  aliases: ["tipetombol", "buttontype"],
  description: "Atur tipe tombol per perintah: list / type / legacy / cta / reset",
  example: ".btntype list menu",
  category: "Owner",
  select: true,
  owner: true,
  async execute({ ctx, app }) {
    const t = (app.db.buttonTypes ||= {});
    const mode = String(ctx.arg(0, "")).toLowerCase();
    const name = String(ctx.arg(1, "")).toLowerCase();
    if (!mode) {
      const rows = Object.entries(t).map(([k, v]) => `• ${k} → ${v}`);
      const P = ctx.prefix || ".";
      await ctx.reply(
        `*Tipe tombol*\nBawaan: *${app.config.buttons?.mode ?? "type"}*\n\n${Object.entries(DESC).map(([k, v]) => `• ${k}: ${v}`).join("\n")}\n\n*Pengecualian:*\n${rows.join("\n") || "-"}\n\nUbah: .btntype <list|type|legacy|cta|reset> <perintah>`
      );
      return ctx.pickList("Tipe tombol bawaan", ["list", "type", "legacy", "cta"].map(k => ({ title: k, description: DESC[k], id: `${P}btntype ${k}` })), { body: "Pilih tipe, lalu tambahkan nama perintah (mis. .btntype list menu).", button: "Tipe" });
    }
    if (!name) return ctx.usage(".btntype <list|type|legacy|cta|reset> <perintah>");
    if (mode === "reset") {
      delete t[name];
      saveDB();
      return ctx.ok(`Tipe tombol ${name} dikembalikan ke bawaan.`);
    }
    if (!DESC[mode]) return ctx.fail("Pilih: list, type, legacy, cta, atau reset.");
    if (!app.runtime?.loader?.commandMap?.get(name)) return ctx.fail(`Perintah "${name}" tidak ditemukan.`);
    t[name] = mode;
    saveDB();
    return ctx.ok(`Tombol ${name}: ${DESC[mode]}.`);
  }
};
