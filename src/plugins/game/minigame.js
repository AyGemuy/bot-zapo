import { getMiniGames } from "@/game/index.js";
const CONFIG = {
  PER_PAGE: 10
};

function parseFlags(input = "") {
  const flags = {};
  const flagRegex = /(?:--|-)([a-zA-Z0-9_-]+)(?:[=\s]+("(?:\\"|[^"])*"|'(?:\\'|[^'])*'|[^\s]+))?/g;
  let match;
  while ((match = flagRegex.exec(input)) !== null) {
    let key = match[1].toLowerCase();
    let rawVal = match[2];
    let val = true;
    const aliasMap = {
      id: ["i", "idx", "index", "play", "game", "no", "g"],
      search: ["s", "q", "find", "query"],
      random: ["r", "rand", "acak"],
      page: ["p", "pg"]
    };
    for (const [realKey, aliases] of Object.entries(aliasMap)) {
      if (aliases.includes(key)) key = realKey;
    }
    if (rawVal !== undefined) {
      if (
        (rawVal.startsWith('"') && rawVal.endsWith('"')) ||
        (rawVal.startsWith("'") && rawVal.endsWith("'"))
      ) {
        rawVal = rawVal.slice(1, -1);
      }
      if (rawVal === "true") val = true;
      else if (rawVal === "false") val = false;
      else if (!isNaN(rawVal) && rawVal.trim() !== "") val = Number(rawVal);
      else val = rawVal;
    }
    flags[key] = val;
  }
  const cleanPrompt = input.replaceAll(flagRegex, "").trim();
  return {
    flags,
    cleanPrompt
  };
}
export default {
  name: "minigame",
  aliases: ["game", "mg", "htmlgame", "playgame"],
  description: "Mainkan mini game HTML5 interaktif (Sorted A-Z & Realtime)",
  category: "Game",
  select: true,
  limit: false,
  example: "minigame atau minigame 1 atau minigame -i 5 atau minigame -r atau minigame -s flappy",
  async execute({ sock, ctx, msg, app }) {
    try {
      let rawText = ctx.args?.join(" ")?.trim() || "";
      if (!rawText && ctx.text) {
        const raw = ctx.text.trim();
        const firstWord = raw.split(/\s+/)[0].toLowerCase();
        if (
          ["minigame", "game", "mg", "htmlgame", "playgame"].some(alias =>
            firstWord.endsWith(alias)
          )
        ) {
          rawText = raw.slice(firstWord.length).trim();
        }
      }
      const prefix = ctx.prefix || ".";
      const botName = app.config?.name || "bot-zapo";
      const botFooter = app.config?.footer || `${botName} • Mini Game Hub`;
      const userName = ctx.pushname || ctx.sender?.split("@")[0] || "User";
      const targetJid = ctx.id || msg.key?.remoteJid;
      const { flags, cleanPrompt } = parseFlags(rawText);
      const rawList = typeof getMiniGames === "function" ? getMiniGames() : [];
      if (!rawList.length) {
        await ctx.react("❌");
        return ctx.fail("Tidak ada game yang tersedia di folder game saat ini.");
      }
      const sortedGames = [...rawList]
        .sort((a, b) =>
          (a.title || "").localeCompare(b.title || "", "id", {
            sensitivity: "base"
          })
        )
        .map((game, index) => ({
          ...game,
          index: index + 1
        }));
      async function launchGame(gameItem) {
        if (!gameItem || !gameItem.html) {
          await ctx.react("❌");
          return ctx.fail("Data file game tidak valid atau rusak.");
        }
        await ctx.react("🎮");
        if (flags.file) {
          // berkas .html biasa: dibuka di peramban, tanpa bubble rich sama sekali
          const fileName = `${String(gameItem.title || "game").replaceAll(/[^\p{L}\p{N} _-]/gu, "").trim() || "game"}.html`;
          return ctx.send.to(targetJid, { document: Buffer.from(gameItem.html), fileName, mimetype: "text/html", caption: `🎮 ${gameItem.title}` }, { quoted: msg });
        }
        if (typeof ctx.send.html === "function") {
          return await ctx.send.html({
            title: `🎮 ${gameItem.title || "Mini Game"}`,
            html: gameItem.html,
            quoted: msg
          });
        } else {
          return ctx.reply(
            `–  *M I N I  G A M E*\n\n` +
              `┌  ◦  *Judul* : ${gameItem.title.toUpperCase()}\n` +
              `└  ◦  *Index* : #${gameItem.index}\n\n` +
              `_Fitur airich/browser interaktif tidak didukung pada bot ini._`
          );
        }
      }
      if (flags.random) {
        const randomGame = sortedGames[Math.floor(Math.random() * sortedGames.length)];
        return await launchGame(randomGame);
      }
      const inputTarget = flags.id !== undefined ? flags.id : cleanPrompt;
      if (inputTarget !== "" && inputTarget !== undefined && !flags.search) {
        let selectedGame = null;
        if (!isNaN(inputTarget) && !isNaN(parseFloat(inputTarget))) {
          const targetIndex = Number(inputTarget);
          selectedGame = sortedGames.find(g => g.index === targetIndex);
        }
        if (!selectedGame) {
          const queryStr = String(inputTarget).toLowerCase();
          selectedGame = sortedGames.find(g => (g.title || "").toLowerCase().includes(queryStr));
        }
        if (selectedGame) {
          return await launchGame(selectedGame);
        } else if (!isNaN(inputTarget)) {
          await ctx.react("❌");
          return ctx.fail(
            `Game dengan nomor index *#${inputTarget}* tidak ditemukan. (Tersedia: 1 - ${sortedGames.length})`
          );
        }
      }
      await ctx.react("⏳");
      let displayList = sortedGames;
      const searchQuery = flags.search || "";
      if (searchQuery) {
        displayList = sortedGames.filter(g =>
          (g.title || "").toLowerCase().includes(searchQuery.toLowerCase())
        );
        if (!displayList.length) {
          await ctx.react("❌");
          return ctx.fail(`Tidak ditemukan game dengan judul: *"${searchQuery}"*`);
        }
      }
      const perPage = CONFIG.PER_PAGE;
      const totalPages = Math.ceil(displayList.length / perPage) || 1;
      let page = Number(flags.page) || 1;
      if (page < 1) page = 1;
      if (page > totalPages) page = totalPages;
      const startIndex = (page - 1) * perPage;
      const currentItems = displayList.slice(startIndex, startIndex + perPage);
      const gameRows = currentItems.map(g => ({
        title: `[#${g.index}] ${g.title || "Untitled"}`.slice(0, 24),
        id: `${prefix}minigame -i ${g.index}`,
        description: `Buka & mainkan ${g.title}`
      }));
      const navRows = [
        {
          title: "🎲 Game Acak (Random)",
          id: `${prefix}minigame -r`,
          description: "Pilih dan mainkan 1 game acak"
        }
      ];
      const sections = [
        {
          title: `🕹️ DAFTAR GAME (Hal ${page}/${totalPages})`,
          rows: gameRows
        },
        {
          title: "⚡ PILIHAN CEPAT",
          rows: navRows
        }
      ];
      const bodyText = `Halaman ${page}/${totalPages} · ${displayList.length} game. Pilih di bawah, atau ketik ${prefix}minigame <nomor>.\nTambah --file bila ingin berkas .html.`;
      try {
        await sock.sendRichFromObject(
          targetJid,
          {
            title: "🎮 Mini Games",
            parts: [
              { type: "table", table: [["No", "Judul"], ...currentItems.map(g => [String(g.index), g.title || "Untitled"])] },
              { type: "tip", content: searchQuery ? `Pencarian: ${searchQuery} · ${userName}` : botName }
            ]
          },
          { quoted: msg }
        );
      } catch (e) {
        console.warn("[minigame] rich gagal:", e?.message || e);
        await ctx.reply(currentItems.map(g => `${g.index}. ${g.title}`).join("\n"), { noButtons: true });
      }
      const buttons = [
        {
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: `🎮 Pilih Game (Hal ${page})`,
            sections
          })
        }
      ];
      let baseCmd = `${prefix}minigame`;
      if (searchQuery) baseCmd += ` -s "${searchQuery}"`;
      if (page > 1) {
        buttons.push({
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: `⬅️ Hal ${page - 1}`,
            id: `${baseCmd} -p ${page - 1}`
          })
        });
      }
      if (page < totalPages) {
        buttons.push({
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: `➡️ Hal ${page + 1}`,
            id: `${baseCmd} -p ${page + 1}`
          })
        });
      }
      const options = {
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 1,
            divider_indices: [1],
            list_title: `${botName} • Game Center`,
            button_title: "Lihat Semua Game"
          }
        },
        contextInfo: {
          forwardingScore: 999,
          isForwarded: true
        },
        quoted: msg
      };
      await ctx.send.cta(bodyText, botFooter, buttons, options);
      await ctx.react("✅");
    } catch (error) {
      console.error("[Minigame Error]:", error?.message || error);
      await ctx.react("❌");
      ctx.fail(`Terjadi kesalahan: ${error?.message || error}`);
    }
  }
};
