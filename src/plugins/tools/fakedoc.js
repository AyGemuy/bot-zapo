import axios from "axios";
import { app } from "../../core/state.js";
import { ffmpeg } from "../../lib/exif.js";
import { simpleQuoted } from "../../lib/quoted.js";

// Peta ekstensi -> mimetype utk tampilan kartu dokumen WA. Sengaja HANYA ekstensi dokumen/gambar/arsip umum yang
// tidak bisa dieksekusi sendiri kalau dibuka — bukan alat penyamaran file berbahaya (exe/apk/bat/sh/dll DITOLAK
// di bawah), supaya fitur ini tetap "ganti nama tampilan file" yang wajar/iseng, bukan vektor penipuan malware.
const EXT_MIME = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  txt: "text/plain",
  csv: "text/csv",
  json: "application/json",
  zip: "application/zip",
  rar: "application/vnd.rar",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif"
};
const BLOCKED_EXT = new Set([
  "exe",
  "apk",
  "msi",
  "bat",
  "cmd",
  "sh",
  "scr",
  "jar",
  "dll",
  "vbs",
  "js",
  "mjs",
  "cpl",
  "com",
  "ps1",
  "deb",
  "rpm",
  "app",
  "dmg",
  "bin",
  "run"
]);
const IMAGE_EXT = new Set(["jpg", "jpeg", "png", "webp", "gif"]);

async function buildThumbnail(buffer) {
  try {
    const jpg = await ffmpeg(buffer, [
      "-vf",
      "scale='min(320,iw)':'min(320,ih)':force_original_aspect_ratio=decrease",
      "-frames:v",
      "1",
      "-f",
      "mjpeg",
      "-q:v",
      "4"
    ]);
    return Buffer.isBuffer(jpg) && jpg.length ? jpg : null;
  } catch {
    return null; // bukan gambar valid / ffmpeg gagal baca -> kirim tanpa preview (ikon generik, tetap jalan)
  }
}

export default {
  name: "fakedoc",
  aliases: ["fakedocument", "asdoc", "senddoc", "todoc"],
  description:
    "Kirim media (reply/URL) sebagai pesan DOKUMEN dengan nama file & ekstensi custom — PDF, Office, gambar (dengan preview asli), dll.",
  category: "Tools",
  limit: true,
  example: "reply gambar dengan .fakedoc Laporan Keuangan.pdf",
  execute: async (sock, ctx, msg) => {
    try {
      const raw = (ctx.query || ctx.args?.join(" ") || "").trim();
      const m = raw.match(/^(.*?)\s*\|\s*(.+)$/) || raw.match(/(.+\.[A-Za-z0-9]{1,5})\s*$/);
      // Dukung 2 gaya: ".fakedoc <caption> | nama-file.ext" ATAU cukup ".fakedoc nama-file.ext" (tanpa caption).
      let fileName, caption;
      if (raw.includes("|")) {
        const [capPart, namePart] = raw.split("|").map(s => s.trim());
        caption = capPart;
        fileName = namePart;
      } else {
        fileName = raw;
        caption = "";
      }
      if (!fileName || !/\.[A-Za-z0-9]{1,5}$/.test(fileName)) {
        return ctx.reply(`–  *F A K E  D O C U M E N T*

Kirim media jadi pesan *Dokumen* dengan nama file bebas (termasuk gambar — tetap ada preview-nya, bukan cuma ikon).

┌  ◦  Reply gambar/video/apapun, lalu:
│     *${ctx.prefix || "."}${ctx.cmd} Laporan Tahunan.pdf*
└  ◦  Caption custom: *${ctx.prefix || "."}${ctx.cmd} Lihat ini | foto.jpg*

Ekstensi didukung: pdf, doc(x), xls(x), ppt(x), txt, csv, json, zip, rar, jpg/jpeg, png, webp, gif.
Ekstensi executable (apk/exe/bat/dll) *ditolak* — fitur ini bukan alat penyamaran file berbahaya.`);
      }
      const ext = fileName.split(".").pop().toLowerCase();
      if (BLOCKED_EXT.has(ext)) {
        return ctx.reply(
          `–  *D I T O L A K*\n\nEkstensi *.${ext}* tidak diperbolehkan (berpotensi disalahgunakan sebagai file eksekusi/malware). Pakai ekstensi dokumen/gambar/arsip biasa.`
        );
      }
      const mimetype = EXT_MIME[ext] || "application/octet-stream";
      let buffer = null;
      const urlMatch = raw.match(/https?:\/\/\S+/);
      if (
        typeof ctx.download === "function" &&
        (ctx.isMedia || ctx.quoted?.isMedia || ctx.mimetype)
      ) {
        buffer = await ctx.download();
      } else if (typeof ctx.quoted?.download === "function") {
        buffer = await ctx.quoted.download();
      } else if (urlMatch) {
        const res = await axios.get(urlMatch[0], { responseType: "arraybuffer", timeout: 30000 });
        buffer = Buffer.from(res.data);
      }
      if (!buffer) {
        return ctx.reply(
          "–  *E R R O R*\n\nReply media (gambar/video/dokumen/audio) atau sertakan link, lalu beri nama file di akhir teks."
        );
      }
      await ctx.react("⏳");
      let jpegThumbnail = null;
      if (IMAGE_EXT.has(ext)) jpegThumbnail = await buildThumbnail(buffer);
      const quotedMsg = typeof simpleQuoted === "function" ? simpleQuoted(ctx) || msg : msg;
      await sock.sendMessage(
        ctx.chat || ctx.id,
        {
          document: buffer,
          fileName,
          mimetype,
          ...(jpegThumbnail ? { jpegThumbnail } : {}),
          ...(caption ? { caption } : {})
        },
        { quoted: quotedMsg }
      );
      await ctx.react("✅");
    } catch (e) {
      console.error("[FAKEDOC ERROR]", e?.message || e);
      await ctx.react("❌").catch(() => {});
      ctx.reply(`–  *E R R O R*\n\nGagal membuat dokumen: ${e?.message || e}`);
    }
  }
};
