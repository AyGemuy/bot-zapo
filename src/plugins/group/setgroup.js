import axios from "axios";

import * as antilink from "@/core/antilink.js";
import * as protect from "@/core/protect.js";

// Nama perintah & alias yang harus dibuang dari teks sebelum parsing.
const COMMANDS = [
  "setgroup",
  "groupsetting",
  "gcset",
  "gcsetting",
  "groupconfig",
  "welcome",
  "leave",
  "detect",
  "antidelete",
  "antilink",
  "antiviewonce",
  "antivo",
  "antibot",
  "nsfw",
  "setwelcome",
  "setleave",
  "level",
  "protect",
  "proteksi",
  "proteksigroup",
  "gcprotect",
  "antitagall",
  "antitagstory",
  "antivirtex"
];

const GROUP_FEATURES = {
  welcome: {
    name: "Welcome Message",
    desc: "Kirim banner sambutan otomatis saat ada member baru bergabung",
    key: "welcome",
    aliases: ["sambut", "sambutan", "wel"]
  },
  leave: {
    name: "Leave / Goodbye",
    desc: "Kirim notifikasi perpisahan saat ada member keluar atau dikick",
    key: "leave",
    aliases: ["goodbye", "keluar", "out", "bye"]
  },
  detect: {
    name: "Group Detective (Updates)",
    desc: "Notifikasi otomatis saat subjek, deskripsi, open/close, atau admin berubah",
    key: "detect",
    aliases: ["deteksi", "groupupdate", "updates", "notif"]
  },
  promote: {
    name: "Promote Alert",
    desc: "Notifikasi khusus saat seorang member diangkat menjadi Admin",
    key: "promote",
    aliases: ["promotalert", "notifpromote"]
  },
  demote: {
    name: "Demote Alert",
    desc: "Notifikasi khusus saat jabatan Admin seorang member dicopot",
    key: "demote",
    aliases: ["demotalert", "notifdemote"]
  },
  antidelete: {
    name: "Anti Delete",
    desc: "Kirim ulang pesan teks atau media yang ditarik/dihapus peserta",
    key: "antidelete",
    aliases: ["antitarik", "antidel", "deleted"]
  },
  autolevelup: {
    name: "Auto Level Up",
    desc: "Notifikasi & banner kenaikan level RPG otomatis saat EXP mencukupi",
    key: "autolevelup",
    aliases: ["levelup", "autolevel", "lvlup", "level"]
  },
  nsfw: {
    name: "NSFW (+18 Mode)",
    desc: "Izinkan perintah dan konten dewasa (+18) di dalam grup ini",
    key: "nsfw",
    aliases: ["dewasa", "porn", "hentai"]
  },
  mute: {
    name: "Group Mute (Silent)",
    desc: "Bot hanya merespon perintah dari Admin & Owner di grup ini",
    key: "mute",
    aliases: ["botmute", "silent", "mutegc"]
  }
};

// Proteksi (anti) diambil dari satu katalog di src/core/protect.js supaya `.setgroup`,
// `.setbot proteksi`, dashboard, dan handler memakai daftar yang sama.
const ANTI_FEATURES = Object.fromEntries(
  protect.ANTI.map(a => [
    a.key,
    { name: a.name, desc: a.desc, key: a.key, aliases: a.aliases, anti: true }
  ])
);
const FEATURES = { ...GROUP_FEATURES, ...ANTI_FEATURES };

function findFeatureKey(query = "") {
  if (!query) return null;
  const q = query.toLowerCase().trim();
  if (FEATURES[q]) return q;
  for (const [key, val] of Object.entries(FEATURES)) {
    if (val.aliases?.includes(q)) return key;
  }
  return null;
}

function parseFlags(input = "") {
  const flags = {};
  const flagRegex = /(?:--|-)([a-zA-Z0-9_-]+)(?:[=\s]+("(?:\\"|[^"])*"|'(?:\\'|[^'])*'|[^\s]+))?/g;
  let match;
  while ((match = flagRegex.exec(input)) !== null) {
    let key = match[1].toLowerCase();
    let rawVal = match[2];
    let val = true;
    if (["key", "k", "fitur", "setting", "feature", "f"].includes(key)) key = "key";
    if (["state", "s", "val", "v", "status", "opt"].includes(key)) key = "state";
    if (["list", "l", "menu", "all", "panel"].includes(key)) key = "list";
    if (["help", "h"].includes(key)) key = "help";
    if (["text", "msg", "pesan", "t", "m"].includes(key)) key = "text";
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
  return {
    flags,
    cleanPrompt: input.replaceAll(flagRegex, "").trim()
  };
}
export default {
  name: "setgroup",
  aliases: COMMANDS,
  description:
    "Satu pintu untuk semua setelan grup: proteksi (anti link, view once, toxic, bot, stiker/video/audio/gambar, NSFW, tagall, tagstory, virtex) dan otomasi (welcome, leave, detect, antidelete, level, mute)",
  category: "Group",
  select: true,
  admin: true,
  group: true,
  example:
    "setgroup | antivirtex on | antitagall on | max 8 | level longgar | antilink add contoh.com | welcome on | setwelcome Halo @user",
  async execute({ sock, ctx, msg, app }) {
    try {
      if (!ctx.isGroup) {
        return ctx.msg("group");
      }
      if (!ctx.isAdmin && !ctx.isOwner) {
        return ctx.msg("admin");
      }
      const prefix = ctx.prefix || ".";
      const cmd = (ctx.command || ctx.cmd || "setgroup").toLowerCase();
      const botName = app.config?.name || "bot-zapo";
      const footerText = `${botName} • Group Security & Automation`;
      const chatId = ctx.chat || ctx.id;
      if (typeof db.ensureGroup === "function") {
        db.ensureGroup(chatId);
      } else {
        if (!app.db) app.db = {};
        if (!app.db.group) app.db.group = {};
        if (!app.db.group[chatId]) {
          app.db.group[chatId] = {
            from: chatId,
            config: {},
            bans: false,
            mute: false,
            welcome: false,
            leave: false,
            detect: true,
            promote: true,
            demote: true,
            antilink: false,
            antidelete: false,
            antibot: false,
            antitoxic: false,
            autolevelup: true,
            nsfw: false
          };
        }
      }
      const groupData = app.db.group[chatId];
      const groupName = ctx.groupName || chatId.split("@")[0];
      let rawText = ctx.args?.join(" ")?.trim() || "";
      if (!rawText && ctx.text) {
        const raw = ctx.text.trim();
        const firstWord = raw.split(/\s+/)[0].toLowerCase();
        const allCmds = COMMANDS;
        if (allCmds.some(a => firstWord.endsWith(a))) {
          rawText = raw.slice(firstWord.length).trim();
        }
      }
      const { flags, cleanPrompt } = parseFlags(rawText);
      const freeTokens = cleanPrompt.split(/\s+/).filter(Boolean);
      if (cmd === "setwelcome" || (cmd === "welcome" && flags.text)) {
        const customText = flags.text || cleanPrompt;
        if (!customText) {
          if (typeof ctx.react === "function") await ctx.react("❌");
          return ctx.reply(`–  *S E T  W E L C O M E*

Silakan masukkan template pesan sambutan untuk member baru.

┌  ◦  *Format* : ${prefix}setwelcome <teks>
└  ◦  *Example* : ${prefix}setwelcome Halo @user, selamat datang di {group}!

–  *V A R I A B E L*
┌  ◦  \`@user\` : Tag member baru
│  ◦  \`{group}\` : Nama grup
│  ◦  \`{desc}\` : Deskripsi grup
│  ◦  \`{total}\` : Total member grup
└  ◦  \`{date}\` / \`{time}\` : Waktu bergabung`);
        }
        groupData.welcome = customText;
        if (typeof db.write === "function") db.write(app.db);
        if (typeof ctx.react === "function") await ctx.react("✅");
        return ctx.reply(
          `–  *S E T  W E L C O M E*\n\n┌  ◦  *Status* : Tersimpan\n└  ◦  *Grup* : ${groupName}\n\nTemplate pesan sambutan baru berhasil diperbarui.\n\n–  *P R E V I E W*\n\n${customText}`,
          {
            quoted: msg
          }
        );
      }
      if (cmd === "setleave" || (cmd === "leave" && flags.text)) {
        const customText = flags.text || cleanPrompt;
        if (!customText) {
          if (typeof ctx.react === "function") await ctx.react("❌");
          return ctx.reply(`–  *S E T  L E A V E*

Silakan masukkan template pesan perpisahan member keluar.

┌  ◦  *Format* : ${prefix}setleave <teks>
└  ◦  *Example* : ${prefix}setleave Selamat tinggal @user dari {group}!

–  *V A R I A B E L*
┌  ◦  \`@user\` : Tag member keluar
│  ◦  \`{group}\` : Nama grup
│  ◦  \`{total}\` : Sisa member grup
└  ◦  \`{time}\` : Waktu keluar`);
        }
        groupData.leave = customText;
        if (typeof db.write === "function") db.write(app.db);
        if (typeof ctx.react === "function") await ctx.react("✅");
        return ctx.reply(
          `–  *S E T  L E A V E*\n\n┌  ◦  *Status* : Tersimpan\n└  ◦  *Grup* : ${groupName}\n\nTemplate pesan perpisahan baru berhasil diperbarui.\n\n–  *P R E V I E W*\n\n${customText}`,
          {
            quoted: msg
          }
        );
      }
      // .antilink add <link…> | del <no|link> | list | reset — satu atau banyak link (pisah baris/koma/spasi)
      const alTokens =
        cmd === "antilink"
          ? freeTokens
          : freeTokens[0]?.toLowerCase() === "antilink"
            ? freeTokens.slice(1)
            : null;
      const alSub = alTokens?.[0]?.toLowerCase();
      if (
        alTokens &&
        [
          "add",
          "tambah",
          "del",
          "hapus",
          "rm",
          "list",
          "daftar",
          "reset",
          "clear",
          "set",
          "type",
          "tipe",
          "jenis"
        ].includes(alSub)
      ) {
        const rest = (ctx.query || rawText).replace(/^\s*(antilink\s+)?\S+\s*/i, "").trim();
        const show = () =>
          antilink.listOf(groupData).length
            ? antilink
                .listOf(groupData)
                .map((e, i) => `${i + 1}. ${e}`)
                .join("\n")
            : "_(kosong — hanya link grup/channel WhatsApp yang diblokir)_";
        const save = () => (typeof db.write === "function" ? db.write(app.db) : null);
        const head = `–  *A N T I  L I N K*\n\n`;
        const typeText = () =>
          antilink
            .typesOf(groupData)
            .map(k => antilink.TYPES[k].label)
            .join(", ") || "_(tidak ada — hanya daftar kustom)_";
        if (["type", "tipe", "jenis"].includes(alSub)) {
          const opts = Object.keys(antilink.TYPES).join(", ");
          if (!rest) {
            return ctx.reply(
              `${head}Jenis link yang diblokir: *${typeText()}*\n\nUbah: ${prefix}antilink type <jenis…>\nPilihan: ${opts}\n(contoh: ${prefix}antilink type wa tele · ${prefix}antilink type all · ${prefix}antilink type reset)`
            );
          }
          if (/^(reset|default)$/i.test(rest)) {
            delete groupData.antilinkTypes;
          } else if (/^(none|kosong)$/i.test(rest)) {
            antilink.setTypes(chatId, []);
          } else {
            const keys = antilink.setTypes(chatId, rest);
            if (!keys.length) return ctx.reply(`${head}Jenis tidak dikenal.\nPilihan: ${opts}`);
          }
          save();
          return ctx.reply(`${head}Jenis link yang diblokir: *${typeText()}*`);
        }
        if (["list", "daftar"].includes(alSub))
          return ctx.reply(
            `${head}Jenis diblokir: *${typeText()}*\n\nLink/kata kunci tambahan:\n${show()}`
          );
        if (["add", "tambah"].includes(alSub)) {
          if (!rest)
            return ctx.reply(
              `${head}Format: ${prefix}antilink add <link> (boleh banyak, pisah baris)`
            );
          const r = antilink.add(chatId, rest);
          save();
          return ctx.reply(
            `${head}${r.added.length ? `Ditambahkan ${r.added.length} link.` : "Semua link sudah ada."}\n\n${show()}`
          );
        }
        if (["del", "hapus", "rm"].includes(alSub)) {
          if (!rest) return ctx.reply(`${head}Format: ${prefix}antilink del <nomor|link>`);
          const r = antilink.del(chatId, rest.split(/\s+/)[0]);
          save();
          return ctx.reply(
            `${head}${r.removed ? `Dihapus: ${r.removed}` : "Link tidak ditemukan."}\n\n${show()}`
          );
        }
        if (["reset", "clear"].includes(alSub)) {
          antilink.set(chatId, []);
          save();
          return ctx.reply(`${head}Daftar link dikosongkan.`);
        }
        antilink.set(chatId, rest); // set <banyak link>
        save();
        return ctx.reply(`${head}Daftar link diganti:\n${show()}`);
      }
      if (flags.help) {
        const allKeys = Object.keys(GROUP_FEATURES)
          .map(k => `\`${k}\``)
          .join(", ");
        return ctx.reply(`–  *S E T  G R O U P*

Silakan tentukan pengaturan fitur atau proteksi otomatisasi grup.

┌  ◦  *Control Panel* : ${prefix}setgroup
│  ◦  *Aktifkan* : ${prefix}setgroup <fitur> on
│  ◦  *Matikan* : ${prefix}setgroup <fitur> off
│  ◦  *Set Welcome* : ${prefix}setwelcome <teks>
│  ◦  *Set Leave* : ${prefix}setleave <teks>
└  ◦  *Reset Template* : ${prefix}welcome reset

–  *D A F T A R  F I T U R*
${allKeys}`);
      }
      const directKey = findFeatureKey(cmd);
      const isMenuCall =
        (freeTokens.length === 0 && !flags.key && !directKey) || Boolean(flags.list);
      if (isMenuCall) {
        if (typeof ctx.react === "function") await ctx.react("⏳");
        let groupMetadata = {};
        try {
          groupMetadata = await sock.groupMetadata(chatId);
        } catch {}
        let groupPic = "https://picsum.photos/seed/cyber/200/200";
        try {
          groupPic = await sock.profilePictureUrl(chatId, "image");
        } catch {}
        const subject = groupMetadata.subject || groupName || "COMMUNITY";
        const nameParts = subject.trim().split(/\s+/);
        const title_l = (nameParts[0] || "GROUP").slice(0, 10).toUpperCase();
        const title_r = (nameParts.slice(1).join(" ") || ".HQ").slice(0, 12).toUpperCase();
        let estDate = "EST. 2023.01.12";
        if (groupMetadata.creation) {
          const d = new Date(groupMetadata.creation * 1e3);
          estDate = `EST. ${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
        }
        const admins = (groupMetadata.participants || []).filter(p => p.admin);
        const adm1 = admins[0] ? `@${admins[0].id.split("@")[0].slice(0, 10)}` : "@Admin_1";
        const adm2 = admins[1] ? `@${admins[1].id.split("@")[0].slice(0, 10)}` : "@Admin_2";
        const adm3 = admins[2] ? `@${admins[2].id.split("@")[0].slice(0, 10)}` : "@Admin_3";
        let mediaOutput = app.config?.media?.banner1 || "https://files.catbox.moe/g2e6i5.jpg";
        try {
          const groupPayload = {
            sub_title: "PROTOCOL: ENCRYPTED_COMM",
            title_l,
            title_r,
            version: "WHATSAPP V2.9",
            est: estDate,
            users: `${(groupMetadata.participants || []).length || 1}`,
            u_title: "Active Entities",
            desc_title: "Core mission",
            desc: (groupMetadata.desc || "Keamanan dan manajemen otomatis grup WhatsApp.").slice(
              0,
              160
            ),
            tag_a: pr.antilink ? "ANTI_LINK" : "NO_ADS",
            tag_b: groupData.autolevelup !== false ? "LEVELUP_ON" : "PRO_VIBES",
            tag_c: groupData.welcome ? "WELCOME_ON" : "CLEAN_JOIN",
            adm_title: "Security Admins",
            adm_name: adm1,
            adm_stat: "LEAD",
            cr_name: adm2,
            cr_stat: "MOD",
            ds_name: adm3,
            ds_stat: "MOD",
            act_title: "Activity Load",
            avg_title: "AVG_DAILY",
            avg_count: "72",
            msg_title: "Pesan",
            msg_count: "842",
            file_title: "Files",
            file_count: "124",
            avatar: groupPic
          };
          const { data } = await axios.post(
            `${app.config?.api?.wudysoft}/api/maker/grup/v1`,
            groupPayload,
            {
              responseType: "arraybuffer",
              headers: {
                "Content-Type": "application/json"
              },
              timeout: 2e4
            }
          );
          if (data) mediaOutput = Buffer.from(data);
        } catch {}
        // Satu panel: proteksi (anti) di atas, otomasi di bawah. Nilai anti memakai hasil
        // protect.settings() supaya kelihatan mana yang ikut bawaan global `.setbot proteksi`.
        const pr = protect.settings(groupData, app.config);
        const statusOf = k => {
          if (FEATURES[k]?.anti) return pr[k] === true;
          const val = groupData[k];
          return k === "autolevelup" ? val !== false : Boolean(val);
        };
        const badgeOf = k => {
          const on = statusOf(k);
          const ikut = FEATURES[k]?.anti && pr.sumber?.[k] === "global";
          const custom = typeof groupData[k] === "string";
          if (!on) return "🔴 [OFF]";
          return custom ? "🟢 [CUSTOM]" : ikut ? "🟢 [ON·GLOBAL]" : "🟢 [ON]";
        };
        const antiStatusText = protect.ANTI.map(a => `│  ◦  ${a.name} : ${badgeOf(a.key)}\n`).join(
          ""
        );
        const autoStatusText = Object.keys(GROUP_FEATURES)
          .map(k => `│  ◦  ${FEATURES[k].name} : ${badgeOf(k)}\n`)
          .join("");
        const tuneText = `│  ◦  Ambang tagall : ${pr.tagallMax} member\n│  ◦  Mode virtex : ${pr.antivirtexLevel}\n└  ◦  Anti link : ${antilink.listOf(groupData).length} kata/domain tambahan`;
        const bodyText = `–  *G R O U P  S E T T I N G S*

Berikut adalah konfigurasi status proteksi & fitur grup saat ini.

┌  ◦  *Grup* : ${subject}
│  ◦  *Peserta* : ${(groupMetadata.participants || []).length || 1} Member
└  ◦  *Role* : Admin & Protection

┌  ◦  *P R O T E K S I*
${antiStatusText.trimEnd()}
└  ◦  *Otomasi* : ${Object.keys(GROUP_FEATURES).length} fitur

┌  ◦  *P E N G A T U R A N*
${tuneText}

_Anti yang bertanda GLOBAL ikut setelan ${prefix}setbot proteksi. Semua bisa diubah dari satu panel ini._`;
        const rowOf = (k, item) => {
          const isActive = statusOf(k);
          const ikut = item.anti && pr.sumber?.[k] === "global";
          return {
            title: `${isActive ? "🟢" : "🔴"} ${item.name}`,
            id: `${prefix}setgroup ${k} ${isActive ? "off" : "on"}`,
            description: `Status: ${isActive ? "Aktif (ON)" : "Nonaktif (OFF)"}${ikut ? " • ikut global" : ""} • Klik untuk ubah`
          };
        };
        // WhatsApp membatasi 10 baris per section, jadi anti dipecah dua kelompok.
        const ANTI_MEDIA = [
          "antilink",
          "antiviewonce",
          "antitoxic",
          "antibot",
          "antisticker",
          "antivideo",
          "antiaudio",
          "antiimage",
          "antinsfw"
        ];
        const ANTI_TEKS = ["antitagall", "antitagstory", "antivirtex"];
        const listSections = [
          {
            title: "🛡️ PROTEKSI LINK & MEDIA",
            rows: ANTI_MEDIA.filter(k => FEATURES[k]).map(k => rowOf(k, FEATURES[k]))
          },
          {
            title: "🧹 PROTEKSI TEKS",
            rows: ANTI_TEKS.filter(k => FEATURES[k]).map(k => rowOf(k, FEATURES[k]))
          },
          {
            title: "⚙️ OTOMASI GRUP",
            rows: Object.keys(GROUP_FEATURES).map(k => rowOf(k, FEATURES[k]))
          }
        ];
        const buttons = [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: "⚙️ BUKA PANEL FITUR GRUP",
              sections: listSections
            })
          }
        ];
        const options = {
          image: mediaOutput,
          params: {
            bottom_sheet: {
              in_thread_buttons_limit: 1,
              divider_indices: [1],
              list_title: `${botName} • Security Control`,
              button_title: "Opsi Pengaturan"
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
      // ── Penyetelan angka & level proteksi, satu tempat dengan panel di atas ──
      // .setgroup max 8 · ratio 0.4 · level longgar · uji <teks>   (boleh didahului nama fitur)
      const TUNE_WORDS = [
        "max",
        "maks",
        "maksimal",
        "ratio",
        "rasio",
        "level",
        "mode",
        "uji",
        "tes",
        "test"
      ];
      const tuneAt = freeTokens.findIndex(t => TUNE_WORDS.includes(t.toLowerCase()));
      if (tuneAt >= 0) {
        const sub = freeTokens[tuneAt].toLowerCase();
        const rest = freeTokens.slice(tuneAt + 1);
        const teks = rest.join(" ").trim();
        const prSekarang = protect.settings(groupData, app.config);
        const simpan = () => {
          if (typeof db.write === "function") db.write(app.db);
        };
        const balas = async (judul, isi) => {
          if (typeof ctx.react === "function") await ctx.react("✅");
          return ctx.reply(`–  *${judul}*\n\n${isi}`);
        };
        if (["max", "maks", "maksimal"].includes(sub)) {
          if (!teks) {
            return ctx.reply(
              `–  *A M B A N G  T A G A L L*\n\n` +
                `┌  ◦  *Sekarang* : ${prSekarang.tagallMax} member\n` +
                `│  ◦  *Ubah* : ${prefix}setgroup max 8\n` +
                `└  ◦  *Rasio* : ${prefix}setgroup ratio 0.4 (bagian member, 0.1–1)`
            );
          }
          const n = Number(teks.split(/\s+/)[0]);
          if (!Number.isFinite(n)) {
            if (typeof ctx.react === "function") await ctx.react("❌");
            return ctx.reply(
              `–  *A M B A N G  T A G A L L*\n\n┌  ◦  *Error* : angka tidak valid\n└  ◦  *Contoh* : ${prefix}setgroup max 8`
            );
          }
          protect.set(chatId, { tagallMax: n });
          simpan();
          const baru = protect.settings(groupData, app.config);
          return balas(
            "A M B A N G  T A G A L L",
            `┌  ◦  *Sebelum* : ${prSekarang.tagallMax} member\n│  ◦  *Sekarang* : ${baru.tagallMax} member\n│  ◦  *Rasio* : ${Math.round(baru.tagallRatio * 100)}% member\n└  ◦  *Grup* : ${groupName}`
          );
        }
        if (["ratio", "rasio"].includes(sub)) {
          if (!teks) {
            return ctx.reply(
              `–  *R A S I O  T A G A L L*\n\n┌  ◦  *Sekarang* : ${Math.round(prSekarang.tagallRatio * 100)}% member\n└  ◦  *Contoh* : ${prefix}setgroup ratio 0.4`
            );
          }
          const n = Number(teks.split(/\s+/)[0]);
          if (!Number.isFinite(n) || n <= 0) {
            if (typeof ctx.react === "function") await ctx.react("❌");
            return ctx.reply(
              `–  *R A S I O  T A G A L L*\n\n┌  ◦  *Error* : angka tidak valid\n└  ◦  *Contoh* : ${prefix}setgroup ratio 0.4`
            );
          }
          protect.set(chatId, { tagallRatio: n });
          simpan();
          const baru = protect.settings(groupData, app.config);
          return balas(
            "R A S I O  T A G A L L",
            `┌  ◦  *Sebelum* : ${Math.round(prSekarang.tagallRatio * 100)}% member\n│  ◦  *Sekarang* : ${Math.round(baru.tagallRatio * 100)}% member\n└  ◦  *Grup* : ${groupName}`
          );
        }
        if (["level", "mode"].includes(sub)) {
          const pilihan = teks.split(/\s+/)[0]?.toLowerCase();
          if (!["ketat", "longgar"].includes(pilihan)) {
            if (typeof ctx.react === "function") await ctx.react("❌");
            return ctx.reply(
              `–  *M O D E  V I R T E X*\n\n┌  ◦  *Sekarang* : ${prSekarang.antivirtexLevel}\n│  ◦  *Pilihan* : ketat · longgar\n└  ◦  *Contoh* : ${prefix}setgroup level longgar`
            );
          }
          protect.set(chatId, { antivirtexLevel: pilihan });
          simpan();
          return balas(
            "M O D E  V I R T E X",
            `┌  ◦  *Sebelum* : ${prSekarang.antivirtexLevel}\n│  ◦  *Sekarang* : ${pilihan}\n│  ◦  *Arti* : ${pilihan === "ketat" ? "skrip asing 3 huruf pun dihapus" : "hanya pengulangan dan penanda ekstrem"}\n└  ◦  *Grup* : ${groupName}`
          );
        }
        // uji / tes — coba deteksi pada teks (atau pesan yang dikutip) tanpa menghapus apa pun
        const contoh = teks || ctx.quoted?.text || ctx.quotedText || "";
        if (!contoh) {
          return ctx.reply(
            `–  *U J I  P R O T E K S I*\n\n┌  ◦  *Pakai* : ${prefix}setgroup uji ৭৭৭৭৭৭৭৭\n│  ◦  *Atau* : balas pesan dengan ${prefix}setgroup uji\n└  ◦  *Catatan* : tidak ada pesan yang dihapus`
          );
        }
        const vx = protect.virtex(contoh, { level: prSekarang.antivirtexLevel });
        const ta = protect.tagallOf(
          { text: contoh, mentioned: [], participants: ctx.participants || [] },
          prSekarang
        );
        const status = (hit, alasan) =>
          hit ? `🟢 terdeteksi${alasan ? ` · ${alasan}` : ""}` : "🔴 aman";
        return balas(
          "U J I  P R O T E K S I",
          `┌  ◦  *Virtex* : ${status(vx.hit, vx.alasan.slice(0, 2).join(" · "))}\n` +
            `│  ◦  *Tagall* : ${status(ta.hit, ta.alasan)}\n` +
            `│  ◦  *Mode virtex* : ${prSekarang.antivirtexLevel}\n` +
            `└  ◦  *Teks* : ${contoh.slice(0, 40)}${contoh.length > 40 ? "…" : ""}`
        );
      }
      let targetKey = flags.key ? findFeatureKey(flags.key) : null;
      let targetVal = null;
      if (flags.state !== undefined) {
        if (["on", "enable", "1", "true", true].includes(flags.state)) targetVal = true;
        else if (["off", "disable", "0", "false", false].includes(flags.state)) targetVal = false;
        else if (flags.state === "reset") targetVal = true;
      }
      const inputOption = (directKey ? freeTokens[0] : freeTokens[1] || "").toLowerCase();
      if (inputOption === "reset" || ["on", "enable", "1", "true"].includes(inputOption)) {
        targetVal = true;
      } else if (["off", "disable", "0", "false"].includes(inputOption)) {
        targetVal = false;
      }
      if (directKey) {
        targetKey = directKey;
        if (targetVal === null) {
          const current =
            targetKey === "autolevelup"
              ? groupData[targetKey] !== false
              : Boolean(groupData[targetKey]);
          targetVal = !current;
        }
      } else {
        targetKey = targetKey || findFeatureKey(freeTokens[0] || "");
        if (targetKey && targetVal === null) {
          const current =
            targetKey === "autolevelup"
              ? groupData[targetKey] !== false
              : Boolean(groupData[targetKey]);
          targetVal = !current;
        }
      }
      if (!targetKey || !FEATURES[targetKey]) {
        const listKeys = Object.keys(FEATURES)
          .map(k => `\`${k}\``)
          .join(", ");
        if (typeof ctx.react === "function") await ctx.react("❌");
        return ctx.reply(
          `–  *S E T  G R O U P*\n\nFitur pengaturan tidak ditemukan.\n\n┌  ◦  *Pilihan* : ${listKeys}\n└  ◦  *Example* : ${prefix}autolevelup on atau ${prefix}welcome on`
        );
      }
      const item = FEATURES[targetKey];
      groupData[item.key] = targetVal;
      if (typeof db.write === "function") db.write(app.db);
      if (typeof ctx.react === "function") await ctx.react(targetVal ? "✅" : "🛑");
      const successText = `–  *S E T  G R O U P*

┌  ◦  *Fitur* : ${item.name}
│  ◦  *Status* : ${targetVal ? "Aktif (ON) 🟢" : "Nonaktif (OFF) 🔴"}
│  ◦  *Grup* : ${groupName}
└  ◦  *Fungsi* : ${item.desc}

Pengaturan fitur grup berhasil diperbarui.`;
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
      console.error("[SetGroup Error]:", err);
      if (typeof ctx.react === "function") await ctx.react("❌");
      return ctx.fail(`SetGroup Error: ${err.message || err}`);
    }
  }
};
