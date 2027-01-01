import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";
const STATS_MAP = {
  cp: {
    icon: "⚡",
    label: "Combat Power",
    unit: "CP",
    calc(u) {
      const atk = (Number(u.atk) || 10) * 3.5;
      const def = (Number(u.def) || 5) * 4;
      const hp = (Number(u.hpMax) || 100) * 0.4;
      const mp = (Number(u.manaMax) || 50) * 0.3;
      return Math.round(atk + def + hp + mp + (Number(u.level) || 1) * 25);
    }
  },
  level: {
    icon: "🎖️",
    label: "Level",
    unit: "Lv."
  },
  money: {
    icon: "💰",
    label: "Money",
    unit: "Rp"
  },
  mcoin: {
    icon: "🪙",
    label: "M-Coin",
    unit: "MC"
  },
  exp: {
    icon: "✨",
    label: "EXP",
    unit: "XP"
  },
  atk: {
    icon: "⚔️",
    label: "Attack",
    unit: "ATK"
  },
  def: {
    icon: "🛡️",
    label: "Defense",
    unit: "DEF"
  },
  hp: {
    icon: "❤️",
    label: "HP",
    unit: "HP"
  },
  hpmax: {
    icon: "💖",
    label: "Max HP",
    unit: "HP",
    key: "hpMax"
  },
  mana: {
    icon: "🧪",
    label: "Mana",
    unit: "MP"
  },
  manamax: {
    icon: "🔷",
    label: "Max Mana",
    unit: "MP",
    key: "manaMax"
  },
  limit: {
    icon: "🎫",
    label: "Limit",
    unit: "Tiket"
  }
};
const ALIAS_MAP = {
  power: "cp",
  combat: "cp",
  saldo: "money",
  koin: "money",
  uang: "money",
  xp: "exp",
  lvl: "level",
  darah: "hp",
  mp: "mana",
  maxhp: "hpmax",
  maxmana: "manamax",
  damage: "atk",
  defense: "def"
};

function genBoardHTML(data) {
  const { statLabel, unit, topFive, myRank, myVal, page, totalPages } = data;
  let podiumCardsHTML = "";
  topFive.forEach((p, idx) => {
    const isFirst = idx === 0;
    const badge = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
    podiumCardsHTML += `
      <div class="rank-card ${isFirst ? "first-place" : ""}">
        <div class="medal-slot">${badge}</div>
        <div class="player-meta">
          <div class="player-name">${p.name}</div>
          <div class="player-sub">${p.sub}</div>
        </div>
        <div class="score-badge">${p.val} ${unit}</div>
      </div>
    `;
  });
  return htmlFile("rpg/leaderboard", { statLabel, page, totalPages, podiumCardsHTML, myRank, myVal, unit });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
export default {
  name: "leaderboard",
  aliases: ["lb", "top", "ranking", "topplayer", "fame"],
  description: "Papan peringkat Hall of Fame lengkap dengan Dynamic HTML Canvas Podium",
  category: "RPG",
  example: ".lb atau .lb money atau .lb cp -p 2",
  register: true,
  async execute({ sock, ctx, msg, app }) {
    try {
      await ctx.react?.("⏳");
      const prefix = ctx.prefix || ".";
      const botName = app.config?.name || "bot-zapo";
      const botFooter = app.config?.footer || `${botName} • RPG Engine`;
      const userName = ctx.pushname || ctx.sender.split("@")[0];
      const rawInput = (ctx.args?.join(" ") || ctx.text || "").trim();
      const pageMatch = rawInput.match(/(?:--page|-p)\s+(\d+)/i);
      let page = pageMatch ? parseInt(pageMatch[1], 10) : 1;
      const cleanArgs = rawInput
        .replaceAll(/(?:--page|-p)\s+\d+/gi, "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      let inputCategory = (cleanArgs[0] || "level").toLowerCase();
      if (ALIAS_MAP[inputCategory]) inputCategory = ALIAS_MAP[inputCategory];
      if (!STATS_MAP[inputCategory]) inputCategory = "level";
      const currentStat = STATS_MAP[inputCategory];
      const targetDbKey = currentStat.key || inputCategory;
      const usersData = app.db?.user || app.db?.data?.user || {};
      const allUsers = Object.entries(usersData).filter(([, u]) => u && typeof u === "object");
      if (allUsers.length === 0) {
        await ctx.react?.("❌");
        return ctx.fail("Belum ada data pemain yang tersimpan di database.");
      }
      const sorted = allUsers
        .map(([jid, u]) => {
          let val = 0;
          if (typeof currentStat.calc === "function") {
            val = currentStat.calc(u);
          } else {
            val = Number(u[targetDbKey]) || 0;
          }
          return {
            jid,
            user: u,
            val
          };
        })
        .sort((a, b) => b.val - a.val);
      const itemsPerPage = 5;
      const totalPages = Math.ceil(sorted.length / itemsPerPage) || 1;
      if (page < 1) page = 1;
      if (page > totalPages) page = totalPages;
      const startIndex = (page - 1) * itemsPerPage;
      const currentPageItems = sorted.slice(startIndex, startIndex + itemsPerPage);
      const topFiveData = currentPageItems.map((item, index) => {
        const realRank = startIndex + index + 1;
        const phone = item.jid.split("@")[0];
        const name = String(item.user.name || phone).slice(0, 18);
        return {
          rank: realRank,
          name,
          sub: `Level ${item.user.level || 1} • ${item.user.jobClass ? item.user.jobClass.toUpperCase() : "Adventurer"}`,
          val: item.val.toLocaleString("id-ID")
        };
      });
      const myRank = sorted.findIndex(item => item.jid === ctx.sender) + 1;
      const myObj = sorted.find(item => item.jid === ctx.sender);
      const myVal = (myObj ? myObj.val : 0).toLocaleString("id-ID");
      const html = genBoardHTML({
        statLabel: currentStat.label,
        unit: currentStat.unit,
        topFive: topFiveData,
        myRank,
        myVal,
        page,
        totalPages
      });
      const { buffer } = await renderHtmlToImage(html);
      const topListText = currentPageItems
        .map((item, index) => {
          const realRank = startIndex + index + 1;
          const isLast = index === currentPageItems.length - 1;
          const branch = isLast ? "└" : "│";
          const phone = item.jid.split("@")[0];
          const name = String(item.user.name || phone).slice(0, 18);
          return `${branch}  ◦  *#${realRank}.* ${name} : ${item.val.toLocaleString("id-ID")} ${currentStat.unit}`;
        })
        .join("\n");
      const categoryRows = Object.entries(STATS_MAP).map(([catKey, info]) => ({
        title: `${info.icon} Top ${info.label}`,
        id: `${prefix}lb ${catKey}`,
        description: `Lihat peringkat petualang dengan ${info.label} tertinggi`
      }));
      const buttons = [
        {
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: "🏆 PILIH KATEGORI STATISTIK",
            sections: [
              {
                title: "Kategori Peringkat MMORPG",
                rows: categoryRows
              }
            ]
          })
        }
      ];
      if (page > 1) {
        buttons.push({
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: `⬅️ Hal ${page - 1}`,
            id: `${prefix}lb ${inputCategory} -p ${page - 1}`
          })
        });
      }
      if (page < totalPages) {
        buttons.push({
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: `➡️ Hal ${page + 1}`,
            id: `${prefix}lb ${inputCategory} -p ${page + 1}`
          })
        });
      }
      const bodyText =
        `Hi ${userName}!\nBerikut adalah daftar petualang terhormat dengan *${currentStat.label}* tertinggi.\n\n` +
        `–  *H A L L  O F  F A M E*\n\n` +
        `┌  ◦  *Statistik* : ${currentStat.label}\n` +
        `│  ◦  *Halaman* : ${page} / ${totalPages}\n` +
        `│  ◦  *Total Petualang* : ${sorted.length} Akun\n` +
        `└  ◦  *Peringkat Karaktermu* : #${myRank > 0 ? myRank : "-"} (${myVal} ${currentStat.unit})\n\n` +
        `–  *T O P  P L A Y E R S*\n\n` +
        `${topListText}\n\n` +
        `_Pilih kategori peringkat lain pada menu dropdown di bawah:_`;
      const options = {
        image: buffer,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 2,
            divider_indices: [1],
            list_title: `${botName} • Hall of Fame`,
            button_title: "Kategori Juara"
          }
        },
        contextInfo: {
          mentionedJid: [ctx.sender],
          forwardingScore: 999,
          isForwarded: true
        },
        quoted: msg
      };
      await ctx.react?.("✅");
      if (typeof ctx.send.cta === "function") {
        return await ctx.send.cta(bodyText, botFooter, buttons, options);
      }
      return await ctx.send.to(
        ctx.id,
        {
          image: buffer,
          caption: bodyText,
          mentions: [ctx.sender]
        },
        {
          quoted: msg
        }
      );
    } catch (err) {
      console.error("[LEADERBOARD ERROR]", err);
      await ctx.react?.("❌");
      ctx.fail(`Terjadi kendala saat memuat peringkat: ${err.message}`);
    }
  }
};
