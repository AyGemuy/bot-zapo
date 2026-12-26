// Status dengan stiker musik. Alur status & artwork berdasarkan skrip "iEnz" (Copyright (c) 2026 iEnz), diporting ke zapo-js.
import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

import { uploadRaw } from "@/client/chat-theme.js";
import { botThumb } from "@/media/fake-thumb.js";

const run = promisify(execFile);
const sha = b => crypto.createHash("sha256").update(b).digest();
const flag = (q, name) => q.match(new RegExp(`--${name}[= ]+("([^"]*)"|[^-][^]*?)(?=\\s+--|$)`, "i"))?.slice(1).reduce((a, b) => b ?? a)?.trim();

export default {
  name: "swmusik",
  aliases: ["statusmusik", "swmusic"],
  description: "Buat status WhatsApp dengan label musik (reply audio)",
  category: "Owner",
  owner: true,
  example: ".swmusik --judul Date a Live --artis sweet ARMS --ke 628xxx",
  async execute({ ctx, sock, app }) {
    const P = ctx.prefix || ".";
    const q = ctx.query || "";
    const source = /audio|video/i.test(ctx.quoted?.mimetype || ctx.quoted?.mediaType || "") ? ctx.quoted : null;
    if (!source) return ctx.usage(`Reply audio, lalu:\n${P}swmusik --judul <judul> --artis <artis> [--songid <id>] [--ke 628xx,628yy]\n\nTanpa --ke, status hanya dikirim ke nomor kamu.`);
    const title = flag(q, "judul") || "Audio";
    const artist = flag(q, "artis") || app.config?.name || "Bot";
    const songId = flag(q, "songid") || "712910459726731";
    const audience = (flag(q, "ke") || String(ctx.sender).split("@")[0])
      .split(",")
      .map(n => n.replaceAll(/\D/g, ""))
      .filter(Boolean)
      .map(n => `${n}@s.whatsapp.net`);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "swm-"));
    try {
      await ctx.react("⏳");
      const audio = await source.download();
      if (!Buffer.isBuffer(audio)) throw new Error("gagal mengunduh audio");
      const file = n => path.join(dir, n);
      const media = app.config?.media ?? {};
      const coverUrl = media.banner1 || media.thumb;
      let cover = null;
      if (coverUrl) cover = await fetch(coverUrl, { signal: AbortSignal.timeout(15_000) }).then(async r => (r.ok ? Buffer.from(await r.arrayBuffer()) : null)).catch(() => null);
      if (!cover) {
        const t = botThumb("jpg");
        cover = Buffer.isBuffer(t) ? t : Buffer.from(String(t), "base64");
      }
      fs.writeFileSync(file("cover"), cover);
      fs.writeFileSync(file("audio"), audio);
      await run("ffmpeg", ["-y", "-i", file("cover"), "-vf", "scale=480:480:force_original_aspect_ratio=increase,crop=480:480", "-frames:v", "1", "-q:v", "3", file("art.jpg")]);
      await run("ffmpeg", ["-y", "-loop", "1", "-i", file("cover"), "-i", file("audio"), "-filter_complex", "[0:v]scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=25,format=yuv420p[v]", "-map", "[v]", "-map", "1:a", "-t", "25", "-shortest", "-c:v", "libx264", "-preset", "veryfast", "-crf", "27", "-c:a", "aac", "-b:a", "96k", "-ar", "44100", "-movflags", "+faststart", file("clip.mp4")], { timeout: 12e4 });
      const plain = fs.readFileSync(file("art.jpg"));

      // artwork musik: enkripsi + unggah
      const mediaKey = crypto.randomBytes(32);
      const k = Buffer.from(crypto.hkdfSync("sha256", mediaKey, Buffer.alloc(32), Buffer.from("WhatsApp Music Artwork Keys"), 112));
      const iv = k.subarray(0, 16);
      const cipher = crypto.createCipheriv("aes-256-cbc", k.subarray(16, 48), iv);
      const enc = Buffer.concat([cipher.update(plain), cipher.final()]);
      const body = Buffer.concat([enc, crypto.createHmac("sha256", k.subarray(48, 80)).update(iv).update(enc).digest().subarray(0, 10)]);
      const directPath = await uploadRaw(sock, "newsletter/newsletter-music-artwork", sha(body).toString("base64"), body, "image/jpeg");

      const message = await sock.buildRaw({ video: fs.readFileSync(file("clip.mp4")) }, {});
      const video = message.videoMessage;
      const seconds = Math.min(25, Number(source.seconds || source.msg?.seconds) || 25);
      video.contextInfo = {
        statusSourceType: 1,
        statusAttributions: [{ type: 3, music: { authorName: artist, songId, title, author: artist, artistAttribution: "", isExplicit: false } }]
      };
      video.annotations = [{
        embeddedContent: { embeddedMusic: { songId, author: artist, title, artistAttribution: "", isExplicit: false, musicSongStartTimeInMs: 0, derivedContentStartTimeInMs: 0, overlapDurationInMs: seconds * 1000, artworkDirectPath: directPath, artworkSha256: sha(plain), artworkEncSha256: sha(body), artworkMediaKey: mediaKey } },
        embeddedAction: true
      }];
      await sock.relayMessage("status@broadcast", message, { statusJidList: audience });
      await ctx.react("✅");
      return ctx.ok(`Status musik terkirim ke ${audience.length} nomor.`);
    } catch (e) {
      await ctx.react("❌");
      return ctx.fail(`Status musik gagal: ${e?.message || e}`);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
};
