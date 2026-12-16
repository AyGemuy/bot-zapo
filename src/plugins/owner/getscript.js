import { exec } from "node:child_process";
import fs, { createReadStream } from "node:fs";
import path from "node:path";
import util from "node:util";
import { TMP } from "@/core/paths.js";
const execAsync = util.promisify(exec);

// File/folder yang TIDAK ikut dizip: node_modules (biar kecil & "siap install" via `npm install`),
// sesi WhatsApp & data privat/runtime (database, token login, dll) — bukan source code, jangan sampai bocor.
const EXCLUDES = [
  "node_modules/*",
  "session/*",
  "session/jadibot/*",
  "src/storage/tmp/*",
  ".git/*",
  "*.log",
  "src/storage/data/*.json",
  "src/storage/data/*.sqlite*",
  "src/storage/data/*.db",
  "src/storage/data/*.txt",
  "*.zip",
  "src/storage/temporary/*"
];

export default {
  name: "getscript",
  aliases: ["getsc", "scriptzip", "dapatkansc", "exportscript"],
  description:
    "Rapikan seluruh source code (beautify) lalu kirim sebagai zip siap-install (tanpa node_modules).",
  category: "Owner",
  owner: true,
  async execute({ sock, ctx, msg }) {
    const root = process.cwd();
    const timestamp = Date.now();
    const zipPath = path.join(TMP, `wudysoft-sc-${timestamp}.zip`);
    try {
      await ctx.react("⏳");
      await ctx.reply("🧹 Merapikan source code (beautify)...");
      let beautifyNote = "✅ beautify selesai";
      try {
        await execAsync("npm run beautify", { cwd: root, timeout: 5 * 60 * 1000 });
      } catch (e) {
        // Tidak menghentikan proses: beautify yang gagal sebagian (mis. 1 file aneh) tidak boleh membatalkan
        // seluruh ekspor script — tetap lanjut zip apa adanya, cuma dikasih tahu di caption.
        beautifyNote = `⚠️ beautify: ${String(e?.message || e).slice(0, 150)}`;
      }

      await ctx.reply("📦 Membuat arsip zip (tanpa node_modules)...");
      fs.mkdirSync(path.dirname(zipPath), { recursive: true });
      const excludeArgs = EXCLUDES.map(p => `"${p}"`).join(" ");
      await execAsync(`cd "${root}" && zip -rq "${zipPath}" . -x ${excludeArgs}`, {
        timeout: 5 * 60 * 1000
      });
      if (!fs.existsSync(zipPath)) return ctx.fail("Gagal membuat arsip zip.");

      const sizeMB = (fs.statSync(zipPath).size / 1048576).toFixed(1);
      const chunks = [];
      for await (const chunk of createReadStream(zipPath)) chunks.push(chunk);

      await ctx.send.to(
        ctx.id,
        {
          document: Buffer.concat(chunks),
          fileName: `wudysoft-sc-${timestamp}.zip`,
          mimetype: "application/zip",
          caption:
            `📜 *Wudysoft — Source Code*\n` +
            `${beautifyNote}\n` +
            `📦 Ukuran: ${sizeMB} MB (tanpa node_modules)\n` +
            `⏰ ${new Date(timestamp).toLocaleString("id-ID")}\n\n` +
            `*Cara pakai:*\n` +
            `1. Ekstrak zip\n` +
            `2. \`npm install\`\n` +
            `3. \`npm start\` (atau \`node index.js\`)`
        },
        { quoted: msg }
      );
      await ctx.react("✅");
    } catch (e) {
      await ctx.react("❌");
      ctx.fail(`Error: ${e.message}`);
    } finally {
      await fs.promises.rm(zipPath, { force: true }).catch(() => {});
    }
  }
};
