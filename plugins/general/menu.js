import { app } from "../../core/state.js";
import * as custom from "../../core/custom.js";
import {
  runtime
} from "../../core/tools.js";
import {
  simpleQuoted,
  metaQuoted
} from "../../lib/quoted.js";
export default {
  name: "menu",
  aliases: ["main", "help", "list"],
  description: "Menampilkan menu bot (gambar header + tombol; kartu A2UI opsional lewat dashboard)",
  category: "General",
  execute: async (sock, ctx, msg) => {
    try {
      await ctx.react("⏳");
      const prefix = typeof ctx.prefix === "string" ? ctx.prefix : ".";
      const categories = app.runtime.loader?.getCommandsByCategory?.() || {};
      const categoryNames = Object.keys(categories).sort();
      const totalFitur = Object.values(categories).flat().length;
      const botName = app.config?.name || "Wudysoft";
      const version = app.config?.versions || app.config?.version || "2.0.0";
      const botFooter = app.config?.footer || "Wudysoft • Multi-Device";
      const botUptime = runtime(process.uptime());
      const userData = app.db?.user?.[ctx.sender];
      const userNumber = ctx.sender.split("@")[0];
      const isOwner = userData?.ownerAcces === true || (app.config?.owner || []).some(o => String(o).replace(/\D/g, "") === userNumber);
      const isPremium = userData?.premium?.status === true || isOwner;
      const userStatus = isOwner ? "Owner" : isPremium ? "Premium" : "Free User";
      const userLimit = isOwner || isPremium ? "Unlimited" : userData?.limit ?? app.config?.defaultLimit ?? 20;
      const userLevel = userData?.level || 1;
      const hours = new Date().getHours();
      const greeting = hours < 4 ? "Selamat Malam" : hours < 11 ? "Selamat Pagi" : hours < 15 ? "Selamat Siang" : hours < 18 ? "Selamat Sore" : "Selamat Malam";
      const quotedMsg = typeof metaQuoted === "function" ? metaQuoted(ctx) : typeof simpleQuoted === "function" ? simpleQuoted(ctx) : msg;
      let profilePic = app.config?.media?.avatar || "https://i.pravatar.cc/400?img=58";
      try {
        profilePic = await sock.profilePictureUrl(ctx.sender, "image");
      } catch {}
      const userNameClean = (ctx.pushname || userNumber).slice(0, 20).toUpperCase();
      const badgeRole = isOwner ? "OWNER 👑" : isPremium ? "PREMIUM ⭐" : `LEVEL ${userLevel} 🎮`;
      const clearanceVal = isOwner ? "CLEARANCE: ROOT" : `CLEARANCE: NEB-${userLevel}`;
      const limitVal = isOwner || isPremium ? "LIMIT: INF" : `LIMIT: ${userLimit}`;
      const mcfg0 = custom.getMenu();
      const randomModel = Math.floor(Math.random() * 4) + 1;
      const params = new URLSearchParams({
        header: "NEBULA MECHA",
        tooltip: isOwner ? "CLEARANCE: ROOT" : isPremium ? "CLEARANCE: VIP" : "CLEARANCE: ALPHA",
        avatar: profilePic,
        badge: badgeRole,
        info_pre: "✦ BOT ENGINE ✦",
        info_badge: `${totalFitur} CMDS`,
        name: userNameClean,
        badge_line: `${botName} v${version}`,
        role: isOwner ? "ROOT SYSTEM ADMIN" : isPremium ? "VIP RESEARCHER" : "STANDARD CITIZEN",
        email: `${userNumber}@whatsapp.net`,
        phone: `+${userNumber}`,
        pin: `UPTIME: ${botUptime.slice(0, 15)}`,
        valid: isOwner || isPremium ? "VALID: LIFETIME" : "VALID: 3025",
        clearance: clearanceVal,
        mag: limitVal,
        model: String(randomModel)
      });
      const bannerApiUrl = mcfg0.bannerUrl || `${app.config?.api?.wudysoft || "https://api.wudysoft.com"}/api/maker/id/v1?${params.toString()}`;
      const useImage = mcfg0.showBanner && mcfg0.bannerStyle !== "a2ui"; // bawaan: gambar header tombol biasa (bukan kartu a2ui)
      const a2ui = mcfg0.showBanner && mcfg0.bannerStyle === "a2ui" && typeof ctx.a2ui === "function" ? ctx.a2ui() : null;
      if (a2ui) {
        const imageId = a2ui.raw("Image", {
          url: bannerApiUrl,
          fit: "scale-down",
          variant: "mediumFeature"
        });
        const centeredColId = a2ui.raw("Column", {
          children: [imageId],
          align: "center",
          justify: "center"
        });
        const cardId = a2ui.card(centeredColId);
        a2ui.root([cardId]);
      }
      const bodyText = "\0";
      const mcfg = custom.getMenu();
      const th = custom.activeTheme();
      const shownCats = categoryNames.filter(c => !mcfg.hiddenCategories.includes(c));
      const footerText = custom.fill(mcfg.template || custom.defaultMenuTemplate(th), {
        greeting, user: `@${userNumber}`, name: ctx.pushname || userNumber, bot: botName, version, prefix, runtime: botUptime, categories: shownCats.length,
        commands: totalFitur, limit: userLimit, level: userLevel, status: userStatus, footer: th.footer || botFooter
      });
      const categoryRows = shownCats.map(cat => {
        const cmdCount = categories[cat]?.length || 0;
        return {
          title: `${mcfg.categoryIcon} ${cat.toUpperCase()}`,
          description: `Koleksi ${cmdCount} menu perintah`,
          id: `${prefix}allmenu ${cat}`
        };
      });
      const buttons = [{
        name: "",
        params: {}
      }, {
        name: "single_select",
        params: {
          title: "\0",
          sections: [{
            title: `${botName} • ${mcfg.listHeading}`,
            rows: categoryRows
          }],
          icon: "DEFAULT"
        }
      }, {
        name: "single_select",
        params: {
          title: "\0",
          sections: [{
            title: `${botName} • MENU UTAMA`,
            rows: [{
              title: "All Menu",
              description: "Buka semua perintah bot",
              id: `${prefix}allmenu`
            }, {
              title: "Speed Test",
              description: "Cek kecepatan respon bot",
              id: `${prefix}ping`
            }, {
              title: "Owner Bot",
              description: "Hubungi pemilik bot",
              id: `${prefix}owner`
            }]
          }],
          icon: "REVIEW"
        }
      }, {
        name: "quick_reply",
        params: {
          display_text: "\0",
          id: `${prefix}ping`
        }
      }];
      if (mcfg.mode === "button") {
        buttons.length = 0;
        for (const cat of shownCats.slice(0, mcfg.maxButtons)) buttons.push({ name: "quick_reply", params: { display_text: `${mcfg.categoryIcon} ${cat}`, id: `${prefix}allmenu ${cat}` } });
        if (mcfg.showAllMenu) buttons.push({ name: "quick_reply", params: { display_text: "All Menu", id: `${prefix}allmenu` } });
      }
      if (mcfg.mode === "text") {
        const catText = shownCats.map(cat => `${mcfg.categoryIcon} ${prefix}allmenu ${cat} — ${categories[cat]?.length || 0} perintah`).join("\n");
        await ctx.reply(`${footerText}\n\n${custom.heading("Kategori", th)}\n\n${catText}${mcfg.showAllMenu ? `\n\n${mcfg.categoryIcon} ${prefix}allmenu — semua perintah` : ""}`, { mentions: [ctx.sender] });
        await ctx.react("✅");
        return;
      }
      const baseContextInfo = {
        mentionedJid: [ctx.sender],
        ...app.config?.utils?.contextInfo || {
          forwardingScore: 999,
          isForwarded: true
        }
      };
      if (a2ui && typeof a2ui.send === "function") {
        await a2ui.send(sock, ctx.id, {
          bodyText: bodyText,
          footer: footerText,
          buttons: buttons,
          header: {},
          contextInfo: baseContextInfo,
          quoted: quotedMsg
        });
      } else {
        const ctaButtons = buttons.map(b => ({
          name: b.name,
          buttonParamsJson: JSON.stringify(b.params ?? {})
        }));
        await ctx.sendCta(useImage ? footerText : bodyText, useImage ? (th.footer || botFooter) : footerText, ctaButtons, {
          ...useImage ? { image: bannerApiUrl } : {},
          params: {
            bottom_sheet: {
              in_thread_buttons_limit: 1,
              divider_indices: [1],
              list_title: `${botName} • Main Menu`,
              button_title: "Lihat Kategori"
            }
          },
          contextInfo: baseContextInfo,
          quoted: quotedMsg
        });
      }
      await ctx.react("✅");
    } catch (e) {
      console.error("[MENU ERROR]", e);
      await ctx.react("❌");
      ctx.reply(app.config?.msg?.error || `❌ Gagal menampilkan menu: ${e.message}`);
    }
  }
};