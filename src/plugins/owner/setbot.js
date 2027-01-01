import axios from "axios";

import * as protect from "@/core/protect.js";

const SETTINGS = {
  noprefix: {
    name: "No Prefix",
    desc: "Respon bot tanpa tanda prefix",
    key: "noprefix",
    scope: "global"
  },
  self: {
    name: "Self Mode",
    desc: "Hanya merespon Owner & akun bot sendiri (perintah berprefix)",
    key: "self",
    scope: "global"
  },
  maintenance: {
    name: "Maintenance",
    desc: "Kunci bot untuk mode perbaikan",
    key: "maintenance",
    scope: "global"
  },
  autoread: {
    name: "Auto Read",
    desc: "Otomatis membaca (centang biru) pesan",
    key: "autoRead",
    scope: "global"
  },
  autotyping: {
    name: "Auto Typing",
    desc: "Status mengetik saat bot memproses",
    key: "autoTyping",
    scope: "global"
  },
  antibot: {
    name: "Anti Bot",
    desc: "Blokir respon terhadap bot lain",
    key: "antibot",
    scope: "group",
    aliases: ["antibotgc", "blockbot", "nootherbot"]
  },
  antilink: {
    name: "Anti Link",
    desc: "Hapus otomatis tautan link grup WhatsApp",
    key: "antilink",
    scope: "group",
    aliases: ["antilinkgc", "linkprotect"]
  },
  antitoxic: {
    name: "Anti Toxic",
    desc: "Hapus otomatis kata-kata kasar / kotor",
    key: "antitoxic",
    scope: "group",
    aliases: ["antibadword", "antikasik", "toxic"]
  },
  mute: {
    name: "Group Mute",
    desc: "Bot hanya merespon Owner & Admin grup",
    key: "mute",
    scope: "group",
    aliases: ["mutegroup", "botmute", "silent"]
  },
  antiviewonce: {
    name: "Anti View Once",
    desc: "Kirim ulang foto/video sekali lihat (1x buka)",
    key: "antiviewonce",
    scope: "group",
    aliases: ["antivo", "viewonce", "antisekalilihat", "vo"]
  },
  antisticker: {
    name: "Anti Sticker",
    desc: "Hapus otomatis stiker yang dikirim di grup",
    key: "antisticker",
    scope: "group",
    aliases: ["antistik", "nosticker", "sticker"]
  },
  antivideo: {
    name: "Anti Video",
    desc: "Hapus otomatis video yang dikirim di grup",
    key: "antivideo",
    scope: "group",
    aliases: ["antivid", "novideo", "video"]
  },
  antiaudio: {
    name: "Anti Audio",
    desc: "Hapus otomatis voice note/audio yang dikirim di grup",
    key: "antiaudio",
    scope: "group",
    aliases: ["antivn", "noaudio", "audio", "vn"]
  },
  antiimage: {
    name: "Anti Image",
    desc: "Hapus otomatis foto/gambar yang dikirim di grup",
    key: "antiimage",
    scope: "group",
    aliases: ["antigambar", "antifoto", "noimage", "image", "foto", "gambar"]
  },
  antinsfw: {
    name: "Anti NSFW",
    desc: "Hapus otomatis stiker/foto/video 18+ (NSFW)",
    key: "antinsfw",
    scope: "group",
    aliases: ["antinsfwgc", "autonsfw", "nsfwprotect", "nsfw"]
  }
};

// Katalog proteksi ikut dikenali di sini (antitagall, antitagstory, antivirtex, …)
const ALL_SETTINGS = {
  ...Object.fromEntries(
    protect.ANTI.map(a => [
      a.key,
      { name: a.name, desc: a.desc, key: a.key, scope: "group", aliases: a.aliases }
    ])
  ),
  ...SETTINGS
};

function findKey(query) {
  if (!query) return null;
  const q = query.toLowerCase().trim();
  if (ALL_SETTINGS[q]) return q;
  for (const [key, val] of Object.entries(ALL_SETTINGS)) {
    if (val.aliases?.includes(q)) return key;
  }
  return null;
}
function getState(ctx, item) {
  const chatId = ctx.chat || ctx.id;
  if (item.scope === "group") {
    if (protect.findAnti(item.key))
      return protect.settings(app.db?.group?.[chatId], app.config)[item.key] === true;
    return Boolean(app.db?.group?.[chatId]?.[item.key]);
  }
  return Boolean(app.config?.[item.key]);
}
function setState(ctx, item, val) {
  const chatId = ctx.chat || ctx.id;
  // Di chat pribadi tidak ada grup: fitur ber-scope grup disimpan sebagai bawaan global
  // (app.db.bot.protect) supaya `.setbot antivirtex on` dari owner berlaku untuk semua grup.
  if (item.scope === "group" && !ctx.isGroup && protect.findAnti(item.key)) {
    protect.setGlobal(app.config, { [item.key]: val });
    if (typeof db?.write === "function") db.write(app.db);
    return "global";
  }
  if (item.scope === "group") {
    app.db = app.db || {};
    app.db.group = app.db.group || {};
    app.db.group[chatId] = app.db.group[chatId] || {};
    app.db.group[chatId][item.key] = val;
    if (typeof db?.write === "function") db.write(app.db);
  } else {
    if (!app.config) app.config = {};
    app.config[item.key] = val;
  }
}

function parseFlags(input = "") {
  const flags = {};
  const flagRegex = /(?:--|-)([a-zA-Z0-9_-]+)(?:[=\s]+("(?:\\"|[^"])*"|'(?:\\'|[^'])*'|[^\s]+))?/g;
  let match;
  while ((match = flagRegex.exec(input)) !== null) {
    let key = match[1].toLowerCase();
    let rawVal = match[2];
    let val = true;
    if (["key", "k", "fitur", "setting", "opt"].includes(key)) key = "key";
    if (["state", "s", "val", "v", "status"].includes(key)) key = "state";
    if (["list", "l", "menu", "all"].includes(key)) key = "list";
    if (["help", "h"].includes(key)) key = "help";
    if (rawVal !== undefined) {
      if (
        (rawVal.startsWith('"') && rawVal.endsWith('"')) ||
        (rawVal.startsWith("'") && rawVal.endsWith("'"))
      ) {
        rawVal = rawVal.slice(1, -1);
      }
      if (rawVal === "true") val = true;
      else if (rawVal === "false") val = false;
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
  name: "setbot",
  aliases: [
    "enable",
    "disable",
    "on",
    "off",
    "botsetting",
    "botsettings",
    "antibotgc",
    "blockbot",
    "antilinkgc",
    "linkprotect",
    "antibadword",
    "antikasik",
    "toxic",
    "mutegroup",
    "botmute",
    "silent",
    "antistik",
    "nosticker",
    "antivid",
    "novideo",
    "video",
    "antivn",
    "noaudio",
    "audio",
    "vn",
    "antigambar",
    "antifoto",
    "noimage",
    "image",
    "foto",
    "gambar",
    "antinsfwgc",
    "autonsfw",
    "nsfwprotect"
  ],
  description: "Mengaktifkan atau menonaktifkan setelan bot & grup via CLI & CTA Sheet",
  category: "Owner",
  example: "setbot atau on antiimage atau off antiimage atau on antinsfw",
  async execute({ sock, ctx, msg }) {
    try {
      const prefix = ctx.prefix || ".";
      const cmd = (ctx.command || ctx.cmd || "setbot").toLowerCase();
      const botName = app.config?.name || "bot-zapo";
      const footerText = `${botName} • Bot Control Panel`;
      let rawText = ctx.args?.join(" ")?.trim() || "";
      if (!rawText && ctx.text) {
        const raw = ctx.text.trim();
        const firstWord = raw.split(/\s+/)[0].toLowerCase();
        if (
          ["setbot", "enable", "disable", "on", "off", "botsetting", "botsettings"].some(alias =>
            firstWord.endsWith(alias)
          )
        ) {
          rawText = raw.slice(firstWord.length).trim();
        }
      }
      const { flags, cleanPrompt } = parseFlags(rawText);
      const freeTokens = cleanPrompt.split(/\s+/).filter(Boolean);
      if (flags.help) {
        const globalKeys = Object.entries(SETTINGS)
          .filter(([, v]) => v.scope === "global")
          .map(([k]) => `\`${k}\``)
          .join(", ");
        const groupKeys = Object.entries(SETTINGS)
          .filter(([, v]) => v.scope === "group")
          .map(([k]) => `\`${k}\``)
          .join(", ");
        return ctx.reply(`–  *S E T  B O T*

Silakan tentukan pengaturan fitur bot atau grup yang ingin diubah.

┌  ◦  *Control Panel* : ${prefix}setbot
│  ◦  *Aktifkan* : ${prefix}on <fitur>
│  ◦  *Matikan* : ${prefix}off <fitur>
│  ◦  *Proteksi global* : ${prefix}setbot proteksi
└  ◦  *Toggle Cepat* : ${prefix}antiimage / ${prefix}antinsfw / ${prefix}mute / ${prefix}antilink

–  *F I T U R  G L O B A L*

${globalKeys}

–  *F I T U R  G R U P*

${groupKeys}

–  *F L A G S*

┌  ◦  *-k, --key*   : Nama opsi fitur pengaturan
│  ◦  *-s, --state* : Status aktivasi (\`on\` / \`off\`)
│  ◦  *-l, --list*  : Buka panel interaktif
└  ◦  *-h, --help*  : Menampilkan panduan bantuan ini`);
      }
      // ── Proteksi global: satu daftar dengan `.setgroup`, di sini yang diatur bawaan semua grup ──
      const P_WORDS = ["proteksi", "protect", "protection"];
      const pTokens = P_WORDS.includes(cmd)
        ? freeTokens
        : P_WORDS.includes((freeTokens[0] || "").toLowerCase())
          ? freeTokens.slice(1)
          : null;
      if (pTokens !== null) {
        if (!ctx.isOwner) {
          if (typeof ctx.react === "function") await ctx.react("❌");
          return ctx.msg("owner");
        }
        const gb = protect.globals(app.config);
        const chatIdNow = ctx.chat || ctx.id;
        const grupNow = protect.settings(app.db?.group?.[chatIdNow], app.config);
        const badge = k =>
          typeof gb[k] === "boolean" ? (gb[k] ? "🟢 [ON]" : "🔴 [OFF]") : "⚪ [BAWAAN]";
        if (!pTokens.length) {
          const baris = protect.ANTI.map(
            a => `│  ◦  ${a.name} : ${badge(a.key)}${grupNow[a.key] ? " · grup aktif" : ""}\n`
          ).join("");
          const bodyText = `–  *P R O T E K S I  G L O B A L*

Bawaan untuk semua grup. Grup yang sudah punya setelan sendiri tetap memakai setelan grup.

┌  ◦  *Bawaan*
${baris.trimEnd()}
└  ◦  *Ambang tagall* : ${gb.tagallMax ?? grupNow.tagallMax} member

┌  ◦  *Mode virtex* : ${gb.antivirtexLevel ?? grupNow.antivirtexLevel}
│  ◦  *Ubah* : ${prefix}setbot proteksi <fitur> on|off
└  ◦  *Per grup* : ${prefix}setgroup

_Pilih dari daftar di bawah untuk mengubah._`;
          const rows = protect.ANTI.map(a => ({
            title: `${typeof gb[a.key] === "boolean" ? (gb[a.key] ? "🟢" : "🔴") : "⚪"} ${a.name}`,
            id: `${prefix}setbot proteksi ${a.key} ${gb[a.key] === true ? "off" : gb[a.key] === false ? "hapus" : "on"}`,
            description: `Bawaan: ${typeof gb[a.key] === "boolean" ? (gb[a.key] ? "ON" : "OFF") : "belum diatur"} • Grup ini: ${grupNow[a.key] ? "ON" : "OFF"}`
          }));
          const buttons = [
            {
              name: "single_select",
              buttonParamsJson: JSON.stringify({
                title: "🛡️ BAWAAN PROTEKSI SEMUA GRUP",
                sections: [
                  { title: "🛡️ LINK & MEDIA", rows: rows.slice(0, 9) },
                  { title: "🧹 TEKS", rows: rows.slice(9) }
                ]
              })
            }
          ];
          if (typeof ctx.send?.cta === "function") {
            await ctx.send.cta(bodyText, footerText, buttons, { quoted: msg });
          } else {
            await ctx.reply(bodyText, { quoted: msg });
          }
          if (typeof ctx.react === "function") await ctx.react("✅");
          return;
        }
        const sub = pTokens[0].toLowerCase();
        const anti = protect.findAnti(sub);
        const stateTok = (pTokens[1] || "").toLowerCase();
        // angka/level global
        if (["max", "maks", "ratio", "rasio", "level", "mode"].includes(sub)) {
          const nilai = pTokens[1] || "";
          const patch = ["max", "maks"].includes(sub)
            ? { tagallMax: Number(nilai) }
            : ["ratio", "rasio"].includes(sub)
              ? { tagallRatio: Number(nilai) }
              : { antivirtexLevel: nilai };
          if (["max", "maks", "ratio", "rasio"].includes(sub) && !Number.isFinite(Number(nilai))) {
            if (typeof ctx.react === "function") await ctx.react("❌");
            return ctx.reply(
              `–  *P R O T E K S I  G L O B A L*\n\n┌  ◦  *Error* : angka tidak valid\n└  ◦  *Contoh* : ${prefix}setbot proteksi ${sub} 8`
            );
          }
          if (
            ["level", "mode"].includes(sub) &&
            !["ketat", "longgar"].includes(nilai.toLowerCase())
          ) {
            if (typeof ctx.react === "function") await ctx.react("❌");
            return ctx.reply(
              `–  *P R O T E K S I  G L O B A L*\n\n┌  ◦  *Pilihan* : ketat · longgar\n└  ◦  *Contoh* : ${prefix}setbot proteksi level longgar`
            );
          }
          protect.setGlobal(app.config, patch);
          if (typeof db?.write === "function") db.write(app.db);
          if (typeof ctx.react === "function") await ctx.react("✅");
          const after = protect.globals(app.config);
          return ctx.reply(
            `–  *P R O T E K S I  G L O B A L*\n\n┌  ◦  *Ambang tagall* : ${after.tagallMax ?? "-"} member\n│  ◦  *Rasio* : ${after.tagallRatio ? Math.round(after.tagallRatio * 100) + "%" : "-"}\n│  ◦  *Mode virtex* : ${after.antivirtexLevel ?? "-"}\n└  ◦  *Berlaku* : semua grup yang belum mengatur sendiri`
          );
        }
        if (!anti) {
          const listKeys = protect.ANTI.map(a => `\`${a.key}\``).join(", ");
          if (typeof ctx.react === "function") await ctx.react("❌");
          return ctx.reply(
            `–  *P R O T E K S I  G L O B A L*\n\n┌  ◦  *Pilihan* : ${listKeys}\n└  ◦  *Contoh* : ${prefix}setbot proteksi antivirtex on`
          );
        }
        if (["hapus", "reset", "bawaan", "clear"].includes(stateTok)) {
          protect.clearGlobal(app.config, anti.key);
          if (typeof db?.write === "function") db.write(app.db);
          if (typeof ctx.react === "function") await ctx.react("✅");
          return ctx.reply(
            `–  *P R O T E K S I  G L O B A L*\n\n┌  ◦  *Fitur* : ${anti.name}\n│  ◦  *Bawaan* : dihapus (kembali ke nilai kode)\n└  ◦  *Catatan* : setelan per grup tidak berubah`
          );
        }
        const targetVal = ["on", "enable", "1", "true", "aktif"].includes(stateTok)
          ? true
          : ["off", "disable", "0", "false", "mati"].includes(stateTok)
            ? false
            : !(gb[anti.key] === true);
        protect.setGlobal(app.config, { [anti.key]: targetVal });
        if (typeof db?.write === "function") db.write(app.db);
        if (typeof ctx.react === "function") await ctx.react(targetVal ? "✅" : "🛑");
        const berlaku = Object.values(app.db?.group || {}).filter(
          g => typeof g?.[anti.key] !== "boolean"
        ).length;
        return ctx.reply(
          `–  *P R O T E K S I  G L O B A L*\n\n┌  ◦  *Fitur* : ${anti.name}\n│  ◦  *Bawaan* : ${targetVal ? "Aktif (ON) 🟢" : "Nonaktif (OFF) 🔴"}\n│  ◦  *Fungsi* : ${anti.desc}\n└  ◦  *Grup terpengaruh* : ${berlaku} grup tanpa setelan sendiri\n\n_Setelan per grup tetap menang: ${prefix}setgroup ${anti.key} on|off_`
        );
      }
      const isMenuCall =
        (freeTokens.length === 0 &&
          !flags.key &&
          ["setbot", "botsetting", "botsettings"].includes(cmd)) ||
        flags.list;
      if (isMenuCall) {
        if (typeof ctx.react === "function") await ctx.react("⏳");
        let avatarUrl = app.config?.media?.avatar || "https://picsum.photos/seed/cyber/200/200";
        try {
          avatarUrl = await sock.profilePictureUrl(ctx.chat || ctx.id, "image");
        } catch {
          try {
            avatarUrl = await sock.profilePictureUrl(sock.user?.id, "image");
          } catch {}
        }
        const botOwners = (app.config?.owner || []).map(v => String(v).replaceAll(/\D/g, ""));
        const adm1 = botOwners[0] ? `@${botOwners[0].slice(0, 10)}` : "@System_Root";
        const adm2 = botOwners[1] ? `@${botOwners[1].slice(0, 10)}` : "@Davi_AI";
        const totalUsers = Object.keys(app.db?.user || {}).length || 1;
        let mediaOutput = app.config?.media?.banner1 || "https://files.catbox.moe/g2e6i5.jpg";
        try {
          const cardPayload = {
            sub_title: "PROTOCOL: SYSTEM_CONTROL",
            title_l: (botName.split(" ")[0] || "SYSTEM").toUpperCase().slice(0, 10),
            title_r: ".PANEL",
            version: "BOT ENGINE V2.9",
            est: "EST. 2023.01.12",
            users: `${totalUsers.toLocaleString("id-ID")}`,
            u_title: "Registered Users",
            desc_title: "System Status",
            desc: "Pusat konfigurasi dan kontrol otomatisasi bot. Atur keamanan grup dan pengaturan bot global secara realtime.",
            tag_a: app.config?.self ? "SELF_MODE" : "PUBLIC_OK",
            tag_b: app.config?.autoRead ? "AUTOREAD_ON" : "PRO_VIBES",
            tag_c: app.config?.maintenance ? "MAINTENANCE" : "ONLINE_24H",
            adm_title: "Root Operators",
            adm_name: adm1,
            adm_stat: "ROOT",
            cr_name: adm2,
            cr_stat: "LEAD",
            ds_name: "@Core_Engine",
            ds_stat: "MOD",
            act_title: "System Engine",
            avg_title: "AVG_DAILY",
            avg_count: "95",
            msg_title: "Traffic",
            msg_count: "1.2K",
            file_title: "Memory",
            file_count: "84MB",
            avatar: avatarUrl
          };
          const { data } = await axios.post(
            `${app.config?.api?.wudysoft}/api/maker/grup/v1`,
            cardPayload,
            {
              responseType: "arraybuffer",
              headers: {
                "Content-Type": "application/json"
              },
              timeout: 2e4
            }
          );
          if (data) {
            mediaOutput = Buffer.from(data);
          }
        } catch (err) {
          console.warn("[SetBot Maker Card Fail, fallback banner]:", err.message);
        }
        let globalText = "";
        let groupText = "";
        for (const [, item] of Object.entries(SETTINGS)) {
          const active = getState(ctx, item);
          const line = `│  ◦  ${item.name} : ${active ? "🟢 [ON]" : "🔴 [OFF]"}\n`;
          if (item.scope === "global") globalText += line;
          else groupText += line;
        }
        const bodyText = `–  *B O T  S E T T I N G S*

Berikut adalah status konfigurasi bot saat ini.

┌  ◦  *G L O B A L*
${globalText.trimEnd()}
└  ◦  *Scope* : Owner Only

┌  ◦  *G R O U P*
${groupText.trimEnd()}
└  ◦  *Scope* : Admin Only · ${prefix}setbot proteksi untuk bawaan semua grup

Silakan klik tombol di bawah untuk mengubah status fitur secara instan.`;
        const globalRows = [];
        const groupRows = [];
        for (const [k, item] of Object.entries(SETTINGS)) {
          const active = getState(ctx, item);
          const nextAction = active ? "off" : "on";
          const rowData = {
            title: `${active ? "🟢" : "🔴"} ${item.name}`,
            id: `${prefix}${nextAction} ${k}`,
            description: `Status: ${active ? "Aktif (ON)" : "Nonaktif (OFF)"} • Klik untuk ubah`
          };
          if (item.scope === "global") {
            globalRows.push(rowData);
          } else {
            groupRows.push(rowData);
          }
        }
        const sections = [
          {
            title: "🌐 GLOBAL SETTINGS (OWNER)",
            rows: [
              {
                title: "🛡️ Proteksi Global (semua grup)",
                id: `${prefix}setbot proteksi`,
                description: "Bawaan anti link, view once, toxic, tagall, virtex, dan lainnya"
              },
              ...globalRows
            ]
          },
          {
            title: "🛡️ GROUP SETTINGS (ADMIN)",
            rows: groupRows
          }
        ];
        const buttons = [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: "⚙️ UBAH PENGATURAN FITUR",
              sections
            })
          }
        ];
        const options = {
          image: mediaOutput,
          params: {
            bottom_sheet: {
              in_thread_buttons_limit: 1,
              divider_indices: [1],
              list_title: `${botName} • Settings Panel`,
              button_title: "Buka Control Panel"
            }
          },
          contextInfo: {
            forwardingScore: 999,
            isForwarded: true
          },
          quoted: msg
        };
        if (typeof ctx.send.cta === "function") {
          await ctx.send.cta(bodyText, footerText, buttons, options);
        } else {
          await ctx.reply(bodyText, {
            quoted: msg
          });
        }
        if (typeof ctx.react === "function") await ctx.react("✅");
        return;
      }
      let targetKey = flags.key ? findKey(flags.key) : null;
      let targetVal = null;
      const directKey = findKey(cmd);
      if (flags.state !== undefined) {
        if (["on", "enable", "1", "true", true].includes(flags.state)) targetVal = true;
        else if (["off", "disable", "0", "false", false].includes(flags.state)) targetVal = false;
      }
      if (directKey) {
        targetKey = directKey;
        const opt = (freeTokens[0] || "").toLowerCase();
        if (["on", "enable", "1", "true"].includes(opt)) targetVal = true;
        else if (["off", "disable", "0", "false"].includes(opt)) targetVal = false;
        else if (targetVal === null) targetVal = !getState(ctx, ALL_SETTINGS[targetKey]);
      } else if (["on", "enable"].includes(cmd)) {
        targetVal = true;
        targetKey = targetKey || findKey(freeTokens[0] || "");
      } else if (["off", "disable"].includes(cmd)) {
        targetVal = false;
        targetKey = targetKey || findKey(freeTokens[0] || "");
      } else {
        targetKey = targetKey || findKey(freeTokens[0] || "");
        const opt = (freeTokens[1] || "").toLowerCase();
        if (["on", "enable", "1", "true"].includes(opt)) targetVal = true;
        else if (["off", "disable", "0", "false"].includes(opt)) targetVal = false;
        else if (targetKey && targetVal === null)
          targetVal = !getState(ctx, ALL_SETTINGS[targetKey]);
      }
      if (!targetKey || !ALL_SETTINGS[targetKey]) {
        const listKeys = Object.keys(ALL_SETTINGS)
          .map(k => `\`${k}\``)
          .join(", ");
        if (typeof ctx.react === "function") await ctx.react("❌");
        return ctx.reply(`–  *S E T  B O T*

Opsi fitur pengaturan tidak ditemukan.

┌  ◦  *Pilihan* : ${listKeys}
└  ◦  *Example* : ${prefix}on antiimage atau ${prefix}off antiimage atau ${prefix}on antinsfw`);
      }
      const item = ALL_SETTINGS[targetKey];
      if (item.scope === "global" && !ctx.isOwner) {
        if (typeof ctx.react === "function") await ctx.react("❌");
        return ctx.msg("owner");
      }
      if (item.scope === "group") {
        if (!ctx.isGroup && !protect.findAnti(item.key)) {
          if (typeof ctx.react === "function") await ctx.react("❌");
          return ctx.msg("group");
        }
        if (!ctx.isGroup && protect.findAnti(item.key) && !ctx.isOwner) {
          if (typeof ctx.react === "function") await ctx.react("❌");
          return ctx.msg("owner");
        }
        if (!ctx.isAdmin && !ctx.isOwner) {
          if (typeof ctx.react === "function") await ctx.react("❌");
          return ctx.msg("admin");
        }
      }
      const scopeDitulis = setState(ctx, item, targetVal);
      if (typeof ctx.react === "function") await ctx.react(targetVal ? "✅" : "🛑");
      const scopeText =
        scopeDitulis === "global"
          ? "Bawaan global (semua grup)"
          : item.scope === "global"
            ? "Global (Owner)"
            : "Grup ini (Admin)";
      const successText = `–  *S E T  B O T*

┌  ◦  *Fitur* : ${item.name}
│  ◦  *Status* : ${targetVal ? "Aktif (ON) 🟢" : "Nonaktif (OFF) 🔴"}
│  ◦  *Scope* : ${scopeText}
└  ◦  *Keterangan* : ${item.desc}

Pengaturan fitur bot berhasil diperbarui.${scopeDitulis === "global" ? `\n\n_Setelan per grup tetap menang: ${prefix}setgroup ${item.key} on|off_` : ""}`;
      return ctx.send.to(
        ctx.id,
        {
          text: successText
        },
        {
          quoted: msg
        }
      );
    } catch (err) {
      console.error("[SetBot Error]:", err);
      if (typeof ctx.react === "function") await ctx.react("❌");
      return ctx.fail(`SetBot Error: ${err.message || err}`);
    }
  }
};
