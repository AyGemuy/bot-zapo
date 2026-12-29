function formatBytes(bytes) {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`;
}
export default {
  name: "database",
  aliases: ["db", "turso"],
  description: "Kelola, pantau, dan manipulasi database bot (Turso Cloud SQLite)",
  category: "Owner",
  owner: true,
  async execute({ sock, ctx, msg }) {
    const prefix = typeof ctx.prefix === "string" ? ctx.prefix : ".";
    const botName = app.config?.name || "bot-zapo";
    const footer = app.config.footer || app.config?.footer || `_${botName}_`;
    try {
      const sub = (ctx.args?.[0] || "").toLowerCase();
      const targetParam = ctx.args?.[1];
      if (sub === "backup") {
        if (typeof ctx.react === "function") await ctx.react("⏳");
        if (app.db) await db.flush();
        const jsonString = JSON.stringify(app.db || {}, null, 2);
        const buffer = Buffer.from(jsonString, "utf-8");
        const docCaption =
          `– *D A T A B A S E  -  B A C K U P*\n\n` +
          `┌ ◦ *Size* : ${formatBytes(buffer.length)}\n` +
          `│ ◦ *Total Users* : ${Object.keys(app.db?.user || {}).length} Pengguna\n` +
          `│ ◦ *Total Groups* : ${Object.keys(app.db?.group || {}).length} Grup\n` +
          `│ ◦ *Engine* : ${db.status().mode === "off" ? "SQLite lokal" : "Turso"}\n` +
          `└ ◦ *Time* : ${new Date().toLocaleString("id-ID", {
            timeZone: "Asia/Jakarta"
          })} WIB\n\n` +
          `_Berkas cadangan basis data berhasil diekspor._\n\n` +
          `${footer}`;
        await ctx.send.to(
          ctx.id,
          {
            document: buffer,
            mimetype: "application/json",
            fileName: `database_backup_${Date.now()}.json`,
            caption: docCaption
          },
          {
            quoted: msg
          }
        );
        if (typeof ctx.react === "function") await ctx.react("✅");
        return;
      }
      if (sub === "sync") {
        if (typeof ctx.react === "function") await ctx.react("⏳");
        const ok = await db.flush();
        if (typeof ctx.react === "function") await ctx.react(ok ? "✅" : "❌");
        const info = await db.info();
        const syncText =
          `– *D A T A B A S E  -  S Y N C*\n\n` +
          `┌ ◦ *Status* : ${ok ? "Sukses" : "Gagal"}\n` +
          `│ ◦ *Engine* : ${info.engine}\n` +
          `└ ◦ *Rows* : ${info.rows}\n\n` +
          (ok ? `_Data sudah tersimpan._\n\n` : `_${info.error}. Data disimpan di cadangan SQLite dan dikirim otomatis saat Turso pulih._\n\n`) +
          `${footer}`;
        return ctx.reply(syncText, { quoted: msg });
      }
      if (sub === "resetlimit") {
        if (typeof ctx.react === "function") await ctx.react("⏳");
        const defaultLimit = app.config?.defaultLimit || 20;
        const totalReset =
          typeof db.resetAllLimits === "function" ? db.resetAllLimits(defaultLimit) : 0;
        if (typeof ctx.react === "function") await ctx.react("✅");
        const resetLimitText =
          `– *R E S E T  L I M I T*\n\n` +
          `┌ ◦ *Status* : Sukses\n` +
          `│ ◦ *Users* : ${totalReset} Pengguna\n` +
          `└ ◦ *Default Limit* : ${defaultLimit} Limit\n\n` +
          `_Limit harian seluruh pengguna berhasil dikembalikan ke default._\n\n` +
          `${footer}`;
        return ctx.reply(resetLimitText, {
          quoted: msg
        });
      }
      if (sub === "deluser" || sub === "resetuser") {
        let targetJid = null;
        if (ctx.mentionedJid?.[0]) {
          targetJid = ctx.mentionedJid[0];
        } else if (targetParam) {
          const cleanNum = targetParam.replaceAll(/\D/g, "");
          if (cleanNum.length >= 6) targetJid = `${cleanNum}@s.whatsapp.net`;
        } else if (ctx.quoted?.sender) {
          targetJid = ctx.quoted.sender;
        }
        if (!targetJid) {
          const noUserText =
            `– *D E L E T E  U S E R*\n\n` +
            `┌ ◦ *Usage* : ${prefix}db deluser <nomor/@user>\n` +
            `└ ◦ *Example* : ${prefix}db deluser 6281234567890\n\n` +
            `${footer}`;
          return ctx.reply(noUserText);
        }
        if (!app.db.user?.[targetJid]) {
          return ctx.reply(
            `– *E R R O R*\n\n` +
              `┌ ◦ *Status* : Pengguna tidak ditemukan\n` +
              `└ ◦ *Target* : @${targetJid.split("@")[0]}\n\n` +
              `${footer}`,
            {
              mentions: [targetJid],
              quoted: msg
            }
          );
        }
        delete app.db.user[targetJid];
        await db.flush();
        if (typeof ctx.react === "function") await ctx.react("🗑️");
        const delUserSuccess =
          `– *D E L E T E  U S E R*\n\n` +
          `┌ ◦ *Status* : Sukses Terhapus\n` +
          `└ ◦ *Target* : @${targetJid.split("@")[0]}\n\n` +
          `_Data pengguna berhasil dibersihkan dari basis data._\n\n` +
          `${footer}`;
        return ctx.reply(delUserSuccess, {
          mentions: [targetJid],
          quoted: msg
        });
      }
      if (sub === "delgroup" || sub === "resetgroup") {
        const targetGroup = targetParam || ctx.id;
        if (!targetGroup.endsWith("@g.us")) {
          return ctx.reply(
            `– *E R R O R*\n\n` +
              `┌ ◦ *Status* : ID grup tidak valid\n` +
              `└ ◦ *Example* : ${prefix}db delgroup 120363xxx@g.us\n\n` +
              `${footer}`
          );
        }
        if (!app.db.group?.[targetGroup]) {
          return ctx.reply(
            `– *E R R O R*\n\n` +
              `┌ ◦ *Status* : Data grup tidak ditemukan\n` +
              `└ ◦ *Target* : ${targetGroup}\n\n` +
              `${footer}`
          );
        }
        delete app.db.group[targetGroup];
        await db.flush();
        if (typeof ctx.react === "function") await ctx.react("🗑️");
        const delGroupSuccess =
          `– *D E L E T E  G R O U P*\n\n` +
          `┌ ◦ *Status* : Sukses Terhapus\n` +
          `└ ◦ *Target* : ${targetGroup}\n\n` +
          `_Seluruh konfigurasi grup berhasil di-reset ke awal._\n\n` +
          `${footer}`;
        return ctx.reply(delGroupSuccess, {
          quoted: msg
        });
      }
      if (sub === "resetstats") {
        app.db.cmd = {};
        app.db.stats = {};
        app.db.totalHits = 0;
        await db.flush();
        if (typeof ctx.react === "function") await ctx.react("✅");
        const resetStatsText =
          `– *R E S E T  S T A T S*\n\n` +
          `┌ ◦ *Status* : Sukses\n` +
          `└ ◦ *Total Hits* : 0 Commands\n\n` +
          `_Seluruh riwayat statistik hit dan aktivitas perintah telah dikosongkan._\n\n` +
          `${footer}`;
        return ctx.reply(resetStatsText, {
          quoted: msg
        });
      }
      if (typeof ctx.react === "function") await ctx.react("⏳");
      const info = await db.info();
      const totalUsers = Object.keys(app.db?.user || {}).length;
      const totalGroups = Object.keys(app.db?.group || {}).length;
      const registeredUsers = Object.values(app.db?.user || {}).filter(u => u.registered).length;
      const premiumUsers = Object.values(app.db?.user || {}).filter(
        u => u.premium?.status || u.ownerAcces
      ).length;
      const totalHits = app.db?.totalHits || 0;
      const bodyText =
        `– *D A T A B A S E*\n\n` +
        `┌ ◦ *Engine* : ${info.engine}\n` +
        `│ ◦ *Status* : ${info.mode === "offline" ? "Error — memakai cadangan SQLite lokal" : "Normal"}\n` +
        `│ ◦ *Rows* : ${info.rows}\n` +
        `│ ◦ *Data Size* : ${formatBytes(info.bytes)}\n` +
        `│ ◦ *Latency* : ${info.ping == null ? "-" : `${info.ping} ms`}\n` +
        `└ ◦ *Endpoint* : ${info.url}\n` +
        (info.error ? `_${info.error}_\n` : "") +
        `\n` +
        `– *S T A T I S T I C*\n\n` +
        `┌ ◦ *Total Users* : ${totalUsers} Pengguna\n` +
        `│ ◦ *Registered* : ${registeredUsers} Pengguna\n` +
        `│ ◦ *Premium* : ${premiumUsers} Pengguna\n` +
        `│ ◦ *Total Groups* : ${totalGroups} Grup\n` +
        `└ ◦ *Total Hits* : ${totalHits} Perintah\n\n` +
        `_Pilih opsi administrasi basis data pada tombol di bawah:_\n\n` +
        `${footer}`;
      const sections = [
        {
          title: "SINKRONISASI & CADANGAN",
          rows: [
            {
              title: "Sinkronisasi Database",
              id: `${prefix}db sync`,
              description: "Simpan data ke database sekarang"
            },
            {
              title: "Download Backup File",
              id: `${prefix}db backup`,
              description: "Ekspor dan kirim berkas database JSON ke chat"
            }
          ]
        },
        {
          title: "OPERASI CLEANUP & RESET",
          rows: [
            {
              title: "Reset Limit Semua User",
              id: `${prefix}db resetlimit`,
              description: `Kembalikan limit non-prem ke default (${app.config?.defaultLimit || 20})`
            },
            {
              title: "Reset Hit & Statistik",
              id: `${prefix}db resetstats`,
              description: "Kosongkan hitungan riwayat penggunaan perintah"
            },
            {
              title: "Reset Data Grup Ini",
              id: `${prefix}db delgroup`,
              description: "Hapus konfigurasi grup saat ini"
            }
          ]
        }
      ];
      const buttons = [
        {
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: "PILIH OPSI DATABASE",
            sections
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "Sync Database",
            id: `${prefix}db sync`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "Ambil Backup",
            id: `${prefix}db backup`
          })
        }
      ];
      const bannerMedia =
        app.config?.media?.banner1 ||
        app.config?.media?.thumb ||
        app.config?.media?.banner2 ||
        "https://files.catbox.moe/g2e6i5.jpg";
      const options = {
        image: bannerMedia,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 1,
            divider_indices: [1],
            list_title: `${botName} • Database Control`,
            button_title: "Buka Menu Database"
          }
        },
        contextInfo: app.config?.utils?.contextInfo || {
          forwardingScore: 999,
          isForwarded: true
        },
        quoted: msg
      };
      if (typeof ctx.send.cta === "function") {
        await ctx.send.cta(bodyText, `${botName} • Database`, buttons, options);
      } else {
        await ctx.reply(bodyText, {
          quoted: msg
        });
      }
      if (typeof ctx.react === "function") await ctx.react("✅");
    } catch (e) {
      console.error("[DATABASE CMD ERROR]:", e);
      if (typeof ctx.react === "function") await ctx.react("❌");
      ctx.reply(
        `– *E R R O R*\n\n` +
          `┌ ◦ *Info* : ${e.message}\n` +
          `└ ◦ *Command* : ${ctx.command || "database"}\n\n` +
          `${footer}`
      );
    }
  }
};
