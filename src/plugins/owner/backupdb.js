// Cadangan isi database aktif (Turso / SQLite) sebagai berkas JSON
export default {
  name: "backupdb",
  aliases: ["backupdatabase", "dbbackup"],
  description: "Backup database bot",
  category: "Owner",
  owner: true,
  async execute({ ctx, msg, app }) {
    try {
      const saved = await db.flush();
      const data = app.db ?? {};
      const buffer = Buffer.from(JSON.stringify(data, (k, v) => (typeof v === "bigint" ? v.toString() : v), 2));
      await ctx.send.to(
        ctx.id,
        {
          document: buffer,
          fileName: `database-${Date.now()}.json`,
          mimetype: "application/json",
          caption: `📊 *Database Backup*\n👤 Users: ${Object.keys(data.user || {}).length}\n🏠 Groups: ${Object.keys(data.group || {}).length}${saved ? "" : "\n⚠️ Database sedang error; isi diambil dari memori."}`
        },
        { quoted: msg }
      );
      ctx.react("✅");
    } catch (e) {
      ctx.fail(`Error: ${e.message}`);
    }
  }
};
