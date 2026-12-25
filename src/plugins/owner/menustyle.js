import { STYLES, currentStyle, setStyle } from "@/ui/menu-variants.js";

export default {
  name: "menustyle",
  aliases: ["gayamenu", "setmenustyle"],
  description: "Ganti template menu (acak/kotak/pohon/bintang/teks/dashboard)",
  category: "Owner",
  owner: true,
  async execute({ ctx }) {
    const pick = String(ctx.args?.[0] || "").toLowerCase();
    if (!STYLES.includes(pick))
      return ctx.reply(`Gaya sekarang: *${currentStyle()}*\nPilihan: ${STYLES.join(", ")}\nContoh: .menustyle kotak`);
    setStyle(pick);
    return ctx.reply(`Template menu diganti ke *${pick}*.`);
  }
};
