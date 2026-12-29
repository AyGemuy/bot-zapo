// Live photo: imageMessage (pairedMediaType 5) + videoMessage pasangannya (6) yang ditautkan lewat messageAssociation.
import axios from "axios";

import { buildMsg, prepMedia } from "@/client/wa/index.js";
import { runFfmpeg } from "@/media/ffmpeg.js";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RE_URL = /https?:\/\/[^\s<>"'|]+/gi;
const RE_VID = /\.(mp4|mov|mkv|webm|3gp)(\?|#|$)/i;
const MAX = 64 * 1024 * 1024;

const fetchBuf = async url =>
  Buffer.from(
    (await axios.get(url, { responseType: "arraybuffer", timeout: 60000, maxContentLength: MAX })).data
  );

async function firstFrame(video) {
  const dir = await mkdtemp(join(tmpdir(), "live-"));
  try {
    const i = join(dir, "in.mp4"),
      o = join(dir, "out.jpg");
    await writeFile(i, video);
    await runFfmpeg(["-i", i, "-frames:v", "1", "-q:v", "2", o]);
    return await readFile(o);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export default {
  name: "livephoto",
  aliases: ["photolive", "lphoto", "fotolive"],
  description: "Kirim live photo (foto bergerak) dari video, atau dari link foto + link video",
  category: "Tools",
  example: "reply video + .livephoto  |  .livephoto https://situs/foto.jpg https://situs/video.mp4",
  async execute({ sock, ctx, msg }) {
    const quotedText = ctx.quoted?.text || ctx.quoted?.body || "";
    const urls = `${ctx.query ?? ""} ${quotedText}`.match(RE_URL) ?? [];
    const videoUrl = urls.find(u => RE_VID.test(u));
    const imageUrl = urls.find(u => !RE_VID.test(u));
    const media = ctx.quoted?.isMedia ? ctx.quoted : ctx.hasOwnMedia ? ctx : null;
    const mime = media?.mimetype || "";
    let video, image;
    if (videoUrl) video = await fetchBuf(videoUrl);
    else if (mime.startsWith("video/")) video = await media.download();
    if (!video?.length)
      return ctx.fail("Reply/kirim video, atau beri link video (.mp4). Link foto boleh ditambahkan.");
    if (video.length > MAX) return ctx.fail("Video terlalu besar (maks 64 MB).");
    image = imageUrl ? await fetchBuf(imageUrl) : await firstFrame(video);

    const chat = ctx.chat || msg.key.remoteJid;
    const send = async content => {
      const full = buildMsg(chat, content, { userJid: sock.user?.id });
      await sock.relayMessage(chat, full.message, { messageId: full.key.id });
      return full;
    };

    // siapkan keduanya dulu agar foto tidak terkirim sendirian bila unggah video gagal
    const img = await prepMedia({ image }, { client: sock.client });
    const vid = await prepMedia({ video }, { client: sock.client });
    img.imageMessage.contextInfo = { pairedMediaType: 5, statusSourceType: 0 };
    vid.videoMessage.contextInfo = { pairedMediaType: 6, statusSourceType: 0 };

    const parent = await send(img);
    await send({
      messageContextInfo: {
        messageAssociation: { associationType: 12, parentMessageKey: parent.key }
      },
      ...vid
    });
  }
};
