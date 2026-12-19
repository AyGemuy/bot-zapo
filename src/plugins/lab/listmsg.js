// Pesan daftar (listMessage) — bentuk acuan: node <biz><list v=2 type=product_list/></biz> lewat relayMessage.
import { bizList } from "@/media/labkit.js";

export default {
  name: "listmsg",
  aliases: ["productlist", "plist", "listklasik"],
  description: "Pesan daftar klasik (listMessage): .listmsg Judul | Menu:.menu,Profil:.profile",
  category: "Tools",
  example: ".listmsg Menu Bot | Menu Utama:.menu,Profil:.profile | Tools:.ping,.sc",
  async execute({ ctx, sock, app }) {
    const parts = String(ctx.query || "")
      .split("|")
      .map(s => s.trim())
      .filter(Boolean);
    const title = parts[0] || app.config?.name || "Menu";
    const raw = parts.slice(1);
    const defs = raw.length
      ? raw
      : ["Menu Utama:.menu,Profil:.profile,Bantuan:.help", "Tools:.ping,.sc"];
    const P = ctx.prefix || ".";
    const sections = defs.map(d => {
      const [head, ...rest] = d.split(":");
      const items = (rest.length ? rest.join(":") : head).split(",").map(s => s.trim());
      const rows = items.filter(Boolean).map(it => {
        const [label, cmd] = it.includes("=") ? it.split("=") : [it.replace(/^\./, ""), it];
        const id = String(cmd || label).startsWith(".") ? cmd : `${P}${cmd || label}`;
        return { title: String(label).slice(0, 24), description: `Jalankan ${id}`, rowId: id };
      });
      return { title: rest.length ? head.slice(0, 24) : "Menu", rows };
    });
    await sock.relayMessage(
      ctx.chat,
      {
        listMessage: {
          title: title.slice(0, 60),
          description: "Pilih salah satu menu di bawah.",
          buttonText: "Pilih Menu",
          listType: 1,
          sections,
          footerText: app.config?.footer || ""
        }
      },
      { additionalNodes: [bizList("product_list")] }
    );
  }
};
