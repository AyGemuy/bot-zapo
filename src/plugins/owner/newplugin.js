import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PLUGINS, SCRIPTS } from "@/core/paths.js";

const slug = s =>
  String(s || "")
    .toLowerCase()
    .replaceAll(/[^a-z0-9-]+/g, "-")
    .replaceAll(/^-+|-+$/g, "");

// .newplugin <nama> [kategori] — buat plugin baru dari scripts/plugin-template.js (format terbaru, langsung termuat)
export default {
  name: "newplugin",
  aliases: ["buatplugin", "genplugin"],
  description: "Buat plugin baru dari template terbaru",
  category: "Owner",
  owner: true,
  example: ".newplugin halo tools",
  async execute({ ctx, prefix }) {
    const [rawName, rawCat = "tools"] = ctx.args || [];
    const name = slug(rawName);
    const cat = slug(rawCat) || "tools";
    if (!name)
      return ctx.usage(
        `${prefix}newplugin <nama> [kategori]\nContoh: ${prefix}newplugin halo tools`
      );
    const file = path.join(PLUGINS, cat, `${name}.js`);
    if (fs.existsSync(file)) return ctx.warn(`Plugin *${cat}/${name}.js* sudah ada.`);
    const tpl = fs.readFileSync(path.join(SCRIPTS, "plugin-template.js"), "utf8");
    const label = cat.charAt(0).toUpperCase() + cat.slice(1);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, tpl.replaceAll("__NAME__", name).replaceAll("__CATEGORY__", label));
    return ctx.ok(
      `Plugin dibuat: *plugins/${cat}/${name}.js*\nPerintah: *${prefix}${name}* (dimuat otomatis).`
    );
  }
};
