import fs, { createReadStream } from "node:fs";
import path from "node:path";
import { DATA, TMP } from "@/core/paths.js";
export default {
  name: "backupdb",
  aliases: ["backupdatabase", "dbbackup"],
  description: "Backup database bot",
  category: "Owner",
  owner: true,
  async execute({ sock, ctx, msg }) {
    try {
      const dbPath = path.join(DATA, "database.json");
      if (!fs.existsSync(dbPath)) return ctx.fail("Database tidak ditemukan.");
      const dbData = JSON.parse(fs.readFileSync(dbPath, "utf8"));
      const users = Object.keys(dbData.user || {}).length;
      const groups = Object.keys(dbData.group || {}).length;
      const timestamp = Date.now();
      const backupDir = path.join(TMP, "other");
      fs.mkdirSync(backupDir, {
        recursive: true
      });
      const backupPath = path.join(backupDir, `db-${timestamp}.json`);
      fs.writeFileSync(backupPath, JSON.stringify(dbData, null, 2));
      const chunks = [];
      for await (const chunk of createReadStream(backupPath)) chunks.push(chunk);
      await ctx.send.to(
        ctx.id,
        {
          document: Buffer.concat(chunks),
          fileName: `database-${timestamp}.json`,
          mimetype: "application/json",
          caption: `📊 *Database Backup*\n👤 Users: ${users}\n🏠 Groups: ${groups}`
        },
        {
          quoted: msg
        }
      );
      ctx.react("✅");
      fs.unlinkSync(backupPath);
    } catch (e) {
      ctx.fail(`Error: ${e.message}`);
    }
  }
};
