import { exec } from "node:child_process";
import fs, { createReadStream } from "node:fs";
import path from "node:path";
import util from "node:util";
import { TMP } from "@/core/paths.js";
const execAsync = util.promisify(exec);
export default {
  name: "backupscript",
  aliases: ["backup", "scriptbackup"],
  description: "Backup semua file script bot",
  category: "Owner",
  owner: true,
  async execute({ sock, ctx, msg }) {
    try {
      const root = process.cwd();
      const timestamp = Date.now();
      const backupDir = TMP;
      fs.mkdirSync(backupDir, {
        recursive: true
      });
      const zipPath = path.join(backupDir, `script-${timestamp}.zip`);
      await ctx.reply("⏳ Membuat backup script...");
      await execAsync(
        `cd "${root}" && zip -r "${zipPath}" . -x "node_modules/*" "session/*" "session/jadibot/*" "src/storage/tmp/*" ".git/*" "*.log"`
      );
      if (!fs.existsSync(zipPath)) return ctx.fail("Backup gagal dibuat.");
      const chunks = [];
      for await (const chunk of createReadStream(zipPath)) chunks.push(chunk);
      await ctx.send.to(
        ctx.id,
        {
          document: Buffer.concat(chunks),
          fileName: `script-${timestamp}.zip`,
          mimetype: "application/zip",
          caption: `📦 *Script Backup*\n⏰ ${new Date(timestamp).toLocaleString("id-ID")}`
        },
        {
          quoted: msg
        }
      );
      ctx.react("✅");
      fs.unlinkSync(zipPath);
    } catch (e) {
      ctx.fail(`Error: ${e.message}`);
    }
  }
};
