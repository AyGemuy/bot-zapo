// Menu AI berbentuk tombol pilihan (single_select): daftar perintah kategori AI diambil
// langsung dari loader, jadi selalu sama dengan fitur yang benar-benar aktif di bot.
export default {
  name: "aimenu",
  aliases: ["aihelp", "aipilih", "listai"],
  description: "Daftar fitur AI dalam satu tombol pilihan (bisa dicari)",
  category: "AI",
  example: ".aimenu  |  .aimenu gambar",
  select: true,
  async execute({ ctx, app }) {
    const P = ctx.prefix || ".";
    const loader = app.runtime?.loader;
    const all = loader?.commandMap ? [...new Set(loader.commandMap.values())] : [];
    const list = all
      .filter(c => String(c.category || "").toLowerCase() === "ai" && !c.hidden)
      .sort((a, b) => String(a.name).localeCompare(String(b.name)));
    if (!list.length) return ctx.fail("Belum ada fitur AI yang aktif di bot ini.");
    const q = String(ctx.query || "").toLowerCase().trim();
    const filtered = q
      ? list.filter(c =>
          `${c.name} ${(c.aliases ?? []).join(" ")} ${c.description ?? ""}`.toLowerCase().includes(q)
        )
      : list;
    const shown = filtered.slice(0, 100);
    const body =
      `*Menu AI* — ${shown.length}${q ? ` dari ${list.length}` : ""} fitur` +
      (q ? `\nPencarian: _${q}_` : "") +
      "\n\nPilih salah satu dari tombol, atau ketik " + `\`${P}aimenu <kata kunci>\`.`;
    if (typeof ctx.pickList !== "function")
      return ctx.reply(
        body + "\n\n" + shown.map(c => `▸ ${P}${c.name} — ${c.description || ""}`).join("\n"),
        { noButtons: true }
      );
    // dikelompokkan per huruf awal supaya rapi walau fiturnya ratusan
    const groups = new Map();
    for (const c of shown) {
      const key = String(c.name)[0]?.toUpperCase() || "#";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({
        title: c.name,
        description: String(c.description || "").slice(0, 72),
        id: `${P}${c.name}`
      });
    }
    const sections = [...groups.entries()].map(([k, rows]) => ({ title: k, rows }));
    return ctx.pickList("Menu AI", [], {
      body,
      button: "Pilih fitur AI",
      sections
    });
  }
};
