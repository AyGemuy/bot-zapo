// Stiker bersuara (audio sticker) — versi zapo-js native.
//   0) reply/kirim video|PTV dengan .stickeraudio                           → langsung stiker bersuara (suara video sendiri)
//   1) reply/kirim foto|stiker|GIF|dokumen dengan .stickeraudio             → disimpan 60 dtk
//   2) reply VN/audio/video dengan .stickeraudio                           → terkirim sebagai stiker bersuara
// Zapo tidak punya field StickerMessage.audioMessage / FutureProof(134) di proto-nya, jadi body-nya ditulis sebagai
// byte protobuf mentah dan disisipkan lewat satu hook encode yang aman (hanya aktif untuk pesan bertanda Symbol).
// Upload memakai client.message.upload zapo, pengiriman memakai client.message.send zapo — tanpa fasad Baileys.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { writeFile, readFile, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { proto } from "zapo-js";
import {
  downloadMediaMessage,
  generateMessageIDV2,
  normalizeMessageContent
} from "../../src/client/wa/index.js";
import { writeExif } from "../../src/media/exif.js";
import { simpleQuoted } from "../../src/media/quoted.js";
import { app } from "../../src/core/state.js";
import {
  runFfmpeg,
  fpsModeArgs,
  probeMedia,
  planSync,
  videoSyncFilter,
  audioSyncFilter
} from "../../src/media/ffmpeg.js";

const execFileAsync = promisify(execFile);

const SESSION_TTL_MS = 60 * 1000;
// Tanpa batas durasi: audio/stiker memakai durasi penuh sumber. Ukuran dijaga lewat kompresi adaptif, bukan pemotongan.
const WEBP_TARGET_BYTES = 900 * 1024;
// Tangga kompresi visual (fps, kualitas libwebp, ukuran sisi persegi). Dipakai dari sumber video APAPUN panjangnya.
const VIDEO_LADDER = [
  [15, 70, 512],
  [10, 50, 512],
  [8, 35, 512],
  [8, 30, 448],
  [5, 25, 384],
  [5, 20, 320],
  [4, 15, 256],
  [2, 10, 192]
];
const sessions = (globalThis.__saudioSessions ||= new Map());

/** Durasi sumber (detik) lewat ffprobe; null kalau gagal/tak diketahui (tetap diproses, cuma mulai dari tangga teratas). */
export async function probeDurationSec(file) {
  try {
    const { stdout } = await execFileAsync("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      file
    ]);
    const n = parseFloat(stdout);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

/**
 * Pilih titik awal di `VIDEO_LADDER` berdasarkan durasi sumber, supaya video PANJANG tidak perlu dicoba dari
 * kualitas tertinggi dulu (yang hampir pasti kebesaran & cuma buang waktu decode ulang berkali-kali) — video
 * langsung diproses dari setelan yang realistis untuk durasinya, jadi tetap CEPAT walau video panjang. Video
 * pendek tetap mulai dari kualitas terbaik seperti biasa.
 */
export function ladderStartFor(durationSec) {
  if (!durationSec) return 0;
  const steps = [6, 15, 30, 60, 120, 300, 600]; // detik → indeks tangga
  let i = 0;
  while (i < steps.length && durationSec > steps[i]) i++;
  return Math.min(i, VIDEO_LADDER.length - 1);
}
const BUILDER = Symbol.for("wudysoft.saudio.builder");

function clearSession(key) {
  const existing = sessions.get(key);
  if (existing?.timer) clearTimeout(existing.timer);
  sessions.delete(key);
}

/**
 * Dipakai plugin `sticker` untuk tahu apakah chat/sender ini masih punya sesi Audio Sticker aktif (tahap 1
 * selesai, menunggu reply audio) — supaya tahap ke-2 tetap jalan lewat `.sticker` biasa TANPA perlu mengulang
 * flag --audio di setiap balasan. Key harus identik dengan yang dipakai execute() di bawah.
 */
export function hasActiveSession(ctx, msg) {
  const targetChat = ctx.chat || ctx.id || msg?.key?.remoteJid;
  const sender =
    ctx.sender || ctx.author || msg?.key?.participant || msg?.key?.remoteJid || targetChat;
  return sessions.has(`${targetChat}:${sender}`);
}

function cleanJid(jid = "") {
  if (!jid || typeof jid !== "string") return "";
  const m = /^([^:@]+)(?::\d+)?@(.+)$/.exec(jid);
  return m ? `${m[1]}@${m[2]}` : jid;
}

function varint(n) {
  const out = [];
  let v = n >>> 0;
  while (v > 127) {
    out.push((v & 127) | 128);
    v >>>= 7;
  }
  out.push(v);
  return Buffer.from(out);
}
function ld(fieldNum, body) {
  return Buffer.concat([varint((fieldNum << 3) | 2), varint(body.length), body]);
}
function toRawBytes(val) {
  return !val
    ? Buffer.alloc(0)
    : Buffer.isBuffer(val)
      ? val
      : val instanceof Uint8Array
        ? Buffer.from(val)
        : typeof val === "string"
          ? Buffer.from(val, "base64")
          : Buffer.alloc(0);
}
function enc(Type, obj) {
  return Buffer.from(Type.encode(obj).finish());
}

/* ---------------- Hook encode zapo (idempotent, hanya untuk pesan bertanda) ---------------- */

export function installEncodeHook() {
  const M = proto?.Message;
  if (!M || typeof M.encode !== "function" || M.__saudioHooked) return;
  const origEncode = M.encode;
  M.encode = function (message, writer) {
    const builder = message?.[BUILDER];
    if (typeof builder !== "function") return origEncode.call(this, message, writer);
    // zapo menyuntik contextInfo (mis. ephemeralExpiration) ke stickerMessage; ambil lalu jangan tulis stickerMessage di root
    const sticker = message.stickerMessage;
    const { stickerMessage, ...rest } = message;
    // body dibangun LEBIH DULU: writer protobuf zapo dipakai bersama, encode bersarang di tengah penulisan akan merusaknya
    const body = Buffer.from(builder(sticker));
    const w = origEncode.call(this, rest, writer);
    // FutureProofMessage di field 134 (tag 1074)
    w.uint32(1074).bytes(body);
    return w;
  };
  M.__saudioHooked = true;
}

function buildFutureProofAudioStickerBody({
  stickerBase,
  audioBase,
  quoteContext,
  zapoInjectedContext,
  webpMeta,
  audioSeconds
}) {
  const { StickerMessage, AudioMessage } = proto.Message;
  const ContextInfo = proto.ContextInfo || proto.Message.ContextInfo;
  // ContextInfo.mediaDomainInfo = field 74 { mediaKeyDomain(1)=1, e2EeMediaKey(2)=mediaKey }
  function mediaDomainInfo(key) {
    return ld(74, Buffer.concat([Buffer.from([0x08, 0x01]), ld(2, toRawBytes(key))]));
  }

  const audioEncoded = enc(AudioMessage, {
    url: audioBase.url,
    mimetype: "audio/ogg; codecs=opus",
    fileSha256: audioBase.fileSha256,
    fileEncSha256: audioBase.fileEncSha256,
    fileLength: audioBase.fileLength,
    mediaKey: audioBase.mediaKey,
    directPath: audioBase.directPath,
    mediaKeyTimestamp: audioBase.mediaKeyTimestamp,
    seconds: audioSeconds,
    ptt: true,
    waveform: audioBase.waveform
  });
  const audioFullBytes = Buffer.concat([audioEncoded, ld(17, mediaDomainInfo(audioBase.mediaKey))]);

  const mergedContext = { ...(zapoInjectedContext || {}), ...(quoteContext || {}) };
  delete mergedContext.mediaDomainInfo;
  delete mergedContext.experienceIds;
  const baseContextBytes =
    Object.keys(mergedContext).length && ContextInfo
      ? enc(ContextInfo, mergedContext)
      : Buffer.alloc(0);

  const stickerEncoded = enc(StickerMessage, {
    url: stickerBase.url,
    fileSha256: stickerBase.fileSha256,
    fileEncSha256: stickerBase.fileEncSha256,
    mediaKey: stickerBase.mediaKey,
    mimetype: "image/webp",
    height: webpMeta.height,
    width: webpMeta.width,
    directPath: stickerBase.directPath,
    fileLength: stickerBase.fileLength,
    mediaKeyTimestamp: stickerBase.mediaKeyTimestamp,
    isAnimated: webpMeta.isAnimated,
    stickerSentTs: Date.now()
  });
  // StickerMessage.contextInfo (17) = baseContext + mediaDomainInfo (74) + experienceIds [13001, 13007] (82)
  const stickerContextBytes = Buffer.concat([
    baseContextBytes,
    mediaDomainInfo(stickerBase.mediaKey),
    ld(82, Buffer.concat([varint(13001), varint(13007)]))
  ]);
  // StickerMessage.audioMessage = field 26
  const stickerFullBytes = Buffer.concat([
    stickerEncoded,
    ld(17, stickerContextBytes),
    ld(26, audioFullBytes)
  ]);
  // FutureProofMessage.message (1) -> Message.stickerMessage (26)
  return ld(1, ld(26, stickerFullBytes));
}

export function hasAudioStickerWireTags(encodedBytes) {
  if (!encodedBytes || encodedBytes.length < 10) return false;
  const buf = Buffer.from(encodedBytes);
  return (
    buf.indexOf(Buffer.from([0xb2, 0x08])) !== -1 && buf.indexOf(Buffer.from([0xd2, 0x01])) !== -1
  );
}

/* ---------------- Deteksi & Unduh Semua Media ---------------- */

function unwrapMessage(rawMsg) {
  if (!rawMsg || typeof rawMsg !== "object") return null;
  let current =
    typeof normalizeMessageContent === "function" ? normalizeMessageContent(rawMsg) : rawMsg;

  for (let i = 0; i < 5 && current; i++) {
    if (current.viewOnceMessage?.message) {
      current = current.viewOnceMessage.message;
    } else if (current.viewOnceMessageV2?.message) {
      current = current.viewOnceMessageV2.message;
    } else if (current.viewOnceMessageV2Extension?.message) {
      current = current.viewOnceMessageV2Extension.message;
    } else if (current.ephemeralMessage?.message) {
      current = current.ephemeralMessage.message;
    } else if (current.documentWithCaptionMessage?.message) {
      current = current.documentWithCaptionMessage.message;
    } else {
      break;
    }
  }
  return current;
}

function detectMediaFromContent(content, metaHint = {}) {
  const unwrapped = unwrapMessage(content);
  if (!unwrapped) return null;

  if (unwrapped.stickerMessage) {
    return {
      role: "visual",
      kind: "sticker",
      isAnimated: Boolean(unwrapped.stickerMessage.isAnimated),
      seconds: 0
    };
  }

  if (unwrapped.imageMessage) {
    return {
      role: "visual",
      kind: "image",
      isAnimated: false,
      seconds: 0
    };
  }

  if (unwrapped.videoMessage || unwrapped.ptvMessage) {
    const vid = unwrapped.videoMessage || unwrapped.ptvMessage;
    return {
      role: "video",
      kind: "video",
      isAnimated: true,
      seconds: Number(vid.seconds || 0)
    };
  }

  if (unwrapped.audioMessage) {
    return {
      role: "audio",
      kind: "audio",
      isAnimated: false,
      seconds: Number(unwrapped.audioMessage.seconds || 0)
    };
  }

  const doc = unwrapped.documentMessage;
  if (doc) {
    const mime = String(doc.mimetype || metaHint.mimetype || "").toLowerCase();
    const fileName = String(doc.fileName || metaHint.fileName || "").toLowerCase();

    if (/webp/.test(mime) || /\.webp$/i.test(fileName)) {
      return { role: "visual", kind: "sticker", isAnimated: false, seconds: 0 };
    }
    if (/image/.test(mime) || /\.(jpe?g|png|bmp|gif|heic|heif|avif|tiff?)$/i.test(fileName)) {
      const isGif = /gif/.test(mime) || /\.gif$/i.test(fileName);
      return {
        role: isGif ? "video" : "visual",
        kind: isGif ? "video" : "image",
        isAnimated: isGif,
        seconds: 0
      };
    }
    if (/video/.test(mime) || /\.(mp4|mov|mkv|webm|avi|flv|3gp|m4v)$/i.test(fileName)) {
      return { role: "video", kind: "video", isAnimated: true, seconds: 0 };
    }
    if (/audio/.test(mime) || /\.(mp3|ogg|opus|wav|m4a|aac|flac|amr|wma|weba)$/i.test(fileName)) {
      return { role: "audio", kind: "audio", isAnimated: false, seconds: 0 };
    }
  }

  return null;
}

function getTargetMedia(sock, ctx, msg) {
  const q = ctx.quoted;
  const ownUnwrapped = unwrapMessage(msg?.message);
  const contextInfo =
    ownUnwrapped?.extendedTextMessage?.contextInfo ||
    ownUnwrapped?.imageMessage?.contextInfo ||
    ownUnwrapped?.videoMessage?.contextInfo ||
    ownUnwrapped?.stickerMessage?.contextInfo ||
    ownUnwrapped?.audioMessage?.contextInfo ||
    ownUnwrapped?.documentMessage?.contextInfo ||
    null;

  const quotedRaw = q?.message || q?.rawMessage || contextInfo?.quotedMessage || null;
  if (quotedRaw) {
    const detectedQuoted = detectMediaFromContent(quotedRaw, {
      mimetype: q?.mimetype,
      fileName: q?.fileName
    });
    if (detectedQuoted) {
      return {
        ...detectedQuoted,
        source: "quoted",
        async download() {
          if (typeof q?.download === "function") {
            const res = await q.download();
            return Array.isArray(res) ? res[0] : res;
          }
          const dlTarget = q?.key
            ? q
            : {
                key: {
                  remoteJid: ctx.chat || ctx.id || msg?.key?.remoteJid,
                  id: contextInfo?.stanzaId,
                  participant: contextInfo?.participant
                },
                message: quotedRaw
              };
          return await downloadMediaMessage(
            dlTarget,
            "buffer",
            {},
            {
              logger: sock?.logger || console,
              ...(typeof sock?.updateMediaMessage === "function"
                ? { reuploadRequest: sock.updateMediaMessage }
                : {})
            }
          );
        }
      };
    }
  }

  if (ownUnwrapped) {
    const detectedOwn = detectMediaFromContent(ownUnwrapped, {
      mimetype: ctx?.mimetype,
      fileName: ctx?.fileName
    });
    if (detectedOwn) {
      return {
        ...detectedOwn,
        source: "direct",
        async download() {
          if (typeof ctx?.download === "function") {
            const res = await ctx.download();
            return Array.isArray(res) ? res[0] : res;
          }
          return await downloadMediaMessage(
            msg,
            "buffer",
            {},
            {
              logger: sock?.logger || console,
              ...(typeof sock?.updateMediaMessage === "function"
                ? { reuploadRequest: sock.updateMediaMessage }
                : {})
            }
          );
        }
      };
    }
  }

  return null;
}

/* ---------------- Konversi WebP EXIF & OGG Opus ---------------- */

function parseWebpMeta(buffer, fallbackAnimated = false) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 30) {
    return { width: 512, height: 512, isAnimated: fallbackAnimated };
  }
  if (
    buffer.subarray(0, 4).toString("ascii") !== "RIFF" ||
    buffer.subarray(8, 12).toString("ascii") !== "WEBP"
  ) {
    return { width: 512, height: 512, isAnimated: fallbackAnimated };
  }
  const chunk = buffer.subarray(12, 16).toString("ascii");
  if (chunk === "VP8 ") {
    return {
      width: buffer.readUInt16LE(26) & 0x3fff || 512,
      height: buffer.readUInt16LE(28) & 0x3fff || 512,
      isAnimated: false
    };
  }
  if (chunk === "VP8L") {
    return {
      width: 1 + (buffer[21] | ((buffer[22] & 0x3f) << 8)) || 512,
      height: 1 + ((buffer[22] >> 6) | (buffer[23] << 2) | ((buffer[24] & 0x0f) << 10)) || 512,
      isAnimated: false
    };
  }
  if (chunk === "VP8X") {
    return {
      width: 1 + buffer.readUIntLE(24, 3) || 512,
      height: 1 + buffer.readUIntLE(27, 3) || 512,
      isAnimated: (buffer[20] & 2) !== 0
    };
  }
  return { width: 512, height: 512, isAnimated: fallbackAnimated };
}

function injectWebpExifFallback(webpBuf, packname, author) {
  const json = {
    "sticker-pack-id": `com.wudysoft.audiosticker.${randomBytes(4).toString("hex")}`,
    "sticker-pack-name": packname,
    "sticker-pack-publisher": author,
    emojis: ["🔊"]
  };
  const exifAttr = Buffer.from([
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x16, 0x00, 0x00, 0x00
  ]);
  const jsonBuf = Buffer.from(JSON.stringify(json), "utf8");
  const exifPayload = Buffer.concat([exifAttr, jsonBuf]);
  exifPayload.writeUIntLE(jsonBuf.length, 14, 4);

  if (
    webpBuf.subarray(0, 4).toString("ascii") !== "RIFF" ||
    webpBuf.subarray(8, 12).toString("ascii") !== "WEBP"
  ) {
    return webpBuf;
  }

  const chunks = [];
  let offset = 12;
  let hasVp8x = false;

  while (offset + 8 <= webpBuf.length) {
    const fourCC = webpBuf.subarray(offset, offset + 4).toString("ascii");
    const size = webpBuf.readUInt32LE(offset + 4);
    const paddedSize = size + (size % 2);
    const chunkEnd = Math.min(webpBuf.length, offset + 8 + paddedSize);
    const chunkSlice = Buffer.from(webpBuf.subarray(offset, chunkEnd));

    if (fourCC === "VP8X" && chunkSlice.length >= 12) {
      hasVp8x = true;
      chunkSlice[8] |= 0x08;
    }

    if (fourCC !== "EXIF") {
      chunks.push(chunkSlice);
    }
    offset += 8 + paddedSize;
  }

  if (!hasVp8x) {
    return webpBuf;
  }

  const exifHeader = Buffer.alloc(8);
  exifHeader.write("EXIF", 0, 4, "ascii");
  exifHeader.writeUInt32LE(exifPayload.length, 4);
  const padByte = exifPayload.length % 2 === 1 ? Buffer.from([0x00]) : Buffer.alloc(0);

  const body = Buffer.concat([...chunks, exifHeader, exifPayload, padByte]);
  const riffHeader = Buffer.alloc(12);
  riffHeader.write("RIFF", 0, 4, "ascii");
  riffHeader.writeUInt32LE(body.length + 4, 4);
  riffHeader.write("WEBP", 8, 4, "ascii");

  return Buffer.concat([riffHeader, body]);
}

async function applyStickerExif(webpBuf, packname, author) {
  const exif = {
    packname: packname || app.config?.name || global.stickpack || "Wudysoft Bot",
    author: author || app.config?.author?.name || global.stickauth || "Wudysoft",
    categories: ["🔊"]
  };

  if (typeof writeExif === "function") {
    try {
      const result = await writeExif({ data: webpBuf, mimetype: "image/webp" }, exif, {});
      if (Buffer.isBuffer(result) && result.length > 0) return result;
    } catch {
      // Fallback ke injeksi EXIF langsung
    }
  }

  return injectWebpExifFallback(webpBuf, exif.packname, exif.author);
}

export async function buildStickerBuffer(rawBuf, kind, options = {}) {
  const { crop = false, pack = "", author = "" } = options;
  const uid = randomBytes(8).toString("hex");
  const inExt = kind === "video" ? "mp4" : kind === "sticker" ? "webp" : "img";
  const tmpIn = join(tmpdir(), `${uid}_vis.${inExt}`);
  const tmpOut = join(tmpdir(), `${uid}_stk.webp`);

  const vfScale = crop
    ? "crop=min(iw\\,ih):min(iw\\,ih),scale=512:512,format=rgba"
    : "scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000,setsar=1";

  try {
    await writeFile(tmpIn, rawBuf);

    if (kind === "sticker") {
      const meta = parseWebpMeta(rawBuf, false);
      if (!crop || meta.isAnimated) {
        const withExif = await applyStickerExif(rawBuf, pack, author);
        return { stickerBuf: withExif, isAnimated: meta.isAnimated };
      }
      await execFileAsync("ffmpeg", [
        "-y",
        "-i",
        tmpIn,
        "-vf",
        vfScale,
        "-c:v",
        "libwebp",
        "-lossless",
        "0",
        "-q:v",
        "80",
        "-an",
        tmpOut
      ]);
      const croppedBuf = await readFile(tmpOut);
      const withExif = await applyStickerExif(croppedBuf, pack, author);
      return { stickerBuf: withExif, isAnimated: false };
    }

    if (kind === "video") {
      const info = await probeMedia(tmpIn);
      const durationSec =
        info?.video?.duration ?? info?.duration ?? (await probeDurationSec(tmpIn));
      const start = ladderStartFor(durationSec);
      // Visual & suara berasal dari video yang sama: awal timeline dinolkan dan panjangnya disamakan dengan audio,
      // sehingga stiker yang berulang tidak bergeser dari suara (sumber utama "tidak sinkron").
      const sync = info?.audio ? planSync(info) : { offset: 0, duration: null };
      const fpsMode = await fpsModeArgs("cfr");
      let webpBuf = null;
      for (const [fps, q, size] of VIDEO_LADDER.slice(start)) {
        await runFfmpeg([
          "-i",
          tmpIn,
          "-an",
          "-vf",
          `${videoSyncFilter()},fps=${fps},${vfScale.replaceAll("512", String(size))}`,
          ...fpsMode,
          ...(sync.duration ? ["-t", String(sync.duration)] : []),
          "-c:v",
          "libwebp",
          "-compression_level",
          "4",
          "-q:v",
          String(q),
          "-loop",
          "0",
          tmpOut
        ]);
        webpBuf = await readFile(tmpOut);
        if (webpBuf.length <= WEBP_TARGET_BYTES) break;
      }

      const withExif = await applyStickerExif(webpBuf, pack, author);
      return { stickerBuf: withExif, isAnimated: true };
    }

    await execFileAsync("ffmpeg", [
      "-y",
      "-i",
      tmpIn,
      "-vf",
      vfScale,
      "-c:v",
      "libwebp",
      "-lossless",
      "0",
      "-q:v",
      "80",
      "-an",
      tmpOut
    ]);
    const webpBuf = await readFile(tmpOut);
    const withExif = await applyStickerExif(webpBuf, pack, author);
    return { stickerBuf: withExif, isAnimated: false };
  } finally {
    await Promise.allSettled([unlink(tmpIn), unlink(tmpOut)]);
  }
}

export async function buildOpusAudioBuffer(rawBuf, isFromVideo = false) {
  const uid = randomBytes(8).toString("hex");
  const tmpIn = join(tmpdir(), `${uid}_aud_in.${isFromVideo ? "mp4" : "bin"}`);
  const tmpOut = join(tmpdir(), `${uid}_aud_out.ogg`);

  try {
    await writeFile(tmpIn, rawBuf);

    // Dari video: samakan awal & panjang dengan visual (lihat buildStickerBuffer).
    const info = isFromVideo ? await probeMedia(tmpIn) : null;
    if (isFromVideo && info && !info.audio)
      throw new Error("Media tersebut tidak memiliki track audio/suara.");
    const sync = isFromVideo && info ? planSync(info) : { offset: 0, duration: null };
    const args = [
      "-i",
      tmpIn,
      ...(isFromVideo ? ["-map", "0:a:0"] : []),
      "-vn",
      "-map_metadata",
      "-1",
      "-af",
      audioSyncFilter(sync, 48000),
      ...(sync.duration ? ["-t", String(sync.duration)] : []),
      "-c:a",
      "libopus",
      "-b:a",
      "48k",
      "-vbr",
      "on",
      "-compression_level",
      "10",
      "-ac",
      "1",
      "-ar",
      "48000",
      "-application",
      "audio",
      "-avoid_negative_ts",
      "make_zero",
      "-f",
      "ogg",
      tmpOut
    ];

    let measured = null;
    try {
      await runFfmpeg(args);
      // durasi nyata hasil encode (bukan perkiraan dari log), dipakai untuk metadata detik stiker bersuara
      const out = await probeMedia(tmpOut);
      measured = out?.duration || null;
    } catch (err) {
      const errLog = String(err?.stderr || err?.message || "");
      if (/matches no streams|does not contain any stream/i.test(errLog)) {
        throw new Error("Media tersebut tidak memiliki track audio/suara.");
      }
      throw new Error(`Gagal mengonversi audio: ${errLog.slice(-250)}`);
    }

    const audioBuf = await readFile(tmpOut);
    if (!audioBuf || audioBuf.length < 150) {
      throw new Error("Audio kosong atau durasi terlalu pendek.");
    }

    const parsedSec = measured ? Math.max(1, Math.round(measured)) : null;

    return {
      audioBuf,
      seconds: parsedSec
    };
  } finally {
    await Promise.allSettled([unlink(tmpIn), unlink(tmpOut)]);
  }
}

/* ---------------- Pengiriman Audio Sticker (zapo native) ---------------- */

/** Menyusun Proto.IMessage bertanda (stickerMessage hanya untuk resolusi atribut stanza; wire-nya ditulis hook). */
export function buildAudioStickerMessage({ sticker, audio, webpMeta, seconds, quoteContext }) {
  installEncodeHook();
  const nowSec = Math.floor(Date.now() / 1000);
  const finalSeconds = Math.max(1, Math.round(seconds || audio.seconds || 5));
  const waveform = audio.waveform?.length
    ? audio.waveform
    : Buffer.from(
        Array.from(
          { length: 64 },
          (_, i) => 18 + ((audio.__sample?.[(i * 19 + 7) % audio.__sample.length] ?? i * 7) % 76)
        )
      );
  const stickerBase = {
    ...sticker,
    mimetype: "image/webp",
    mediaKeyTimestamp: sticker.mediaKeyTimestamp ?? nowSec
  };
  const audioBase = {
    ...audio,
    mimetype: "audio/ogg; codecs=opus",
    ptt: true,
    seconds: finalSeconds,
    waveform,
    mediaKeyTimestamp: audio.mediaKeyTimestamp ?? nowSec
  };
  function builder(captured) {
    return buildFutureProofAudioStickerBody({
      stickerBase,
      audioBase,
      quoteContext,
      zapoInjectedContext: captured?.contextInfo,
      webpMeta,
      audioSeconds: finalSeconds
    });
  }
  const message = {
    stickerMessage: {
      ...stickerBase,
      width: webpMeta.width,
      height: webpMeta.height,
      isAnimated: webpMeta.isAnimated,
      ...(quoteContext ? { contextInfo: quoteContext } : {})
    },
    messageContextInfo: { messageSecret: randomBytes(32) }
  };
  Object.defineProperty(message, BUILDER, { value: builder, enumerable: true });
  return message;
}

async function uploadMedia(client, buffer, type, mimetype) {
  const up = await client.message.upload(buffer, { type, mimetype });
  return {
    url: up.url,
    directPath: up.directPath,
    mediaKey: up.mediaKey,
    fileSha256: up.fileSha256,
    fileEncSha256: up.fileEncSha256,
    fileLength: up.fileLength,
    mediaKeyTimestamp: up.mediaKeyTimestamp
  };
}

async function sendAudioSticker(sock, ctx, msg, stickerBuf, isAnimated, audioBuf, fallbackSeconds) {
  const client = sock.client;
  if (!client?.message?.upload || !client?.message?.send) throw new Error("zapo client belum siap");
  const targetChat = ctx.chat || ctx.id || msg?.key?.remoteJid;
  const webpMeta = parseWebpMeta(stickerBuf, isAnimated);

  const [sticker, audio] = await Promise.all([
    uploadMedia(client, stickerBuf, "sticker", "image/webp"),
    uploadMedia(client, audioBuf, "ptt", "audio/ogg; codecs=opus")
  ]);
  audio.__sample = audioBuf;

  const quotedMsg = typeof simpleQuoted === "function" ? simpleQuoted(ctx) || msg : msg;
  const qParticipant = quotedMsg?.key?.participant || (ctx.isGroup ? ctx.sender : undefined);
  const quoteContext =
    quotedMsg?.key?.id && quotedMsg?.message
      ? {
          stanzaId: quotedMsg.key.id,
          ...(qParticipant ? { participant: cleanJid(qParticipant) } : {}),
          quotedMessage: quotedMsg.message
        }
      : undefined;

  const message = buildAudioStickerMessage({
    sticker,
    audio,
    webpMeta,
    seconds: fallbackSeconds,
    quoteContext
  });
  const verify = proto.Message.encode(message).finish();
  if (!hasAudioStickerWireTags(verify))
    throw new Error("Verifikasi wire protobuf gagal: tag 1074/210 tidak ditemukan.");

  const to = String(targetChat).includes("@")
    ? targetChat
    : `${String(targetChat).replace(/\D/g, "")}@s.whatsapp.net`;
  const id = generateMessageIDV2(sock?.user?.id || to);
  await client.message.send(to, message, { id });
}

/* ---------------- Plugin Export ---------------- */

export default {
  name: "stickeraudio",
  aliases: ["stikeraudio", "saudio", "sa", "audiosticker", "astick", "asticker"],
  description:
    "Membuat stiker bersuara dari semua media (video: otomatis pakai suaranya; foto/stiker: reply audio)",
  category: "Sticker",
  limit: true,
  example:
    "1. Reply foto/stiker/video dengan .stickeraudio\n2. Reply VN/audio dengan .stickeraudio",
  async execute(sock, ctx, msg) {
    const targetChat = ctx.chat || ctx.id || msg?.key?.remoteJid;
    const sender =
      ctx.sender || ctx.author || msg?.key?.participant || msg?.key?.remoteJid || targetChat;
    const sessionKey = `${targetChat}:${sender}`;
    const session = sessions.get(sessionKey);

    const rawQuery = (ctx.query || ctx.text || ctx.args?.join(" ") || "").trim();
    const prefix = ctx.prefix || ".";
    const command = (ctx.cmd || ctx.command || "stickeraudio").toLowerCase();
    const cmd = `${prefix}${command}`;

    if (!sock) {
      return await ctx.reply("❌ Socket bot tidak ditemukan!");
    }

    try {
      if (/^(batal|cancel)$/i.test(rawQuery)) {
        if (!session) {
          return await ctx.reply("❌ Tidak ada sesi Audio Sticker yang aktif.");
        }
        clearSession(sessionKey);
        return await ctx.reply("✅ Sesi Audio Sticker dibatalkan.");
      }

      if (/^(auto|langsung|self)$/i.test(rawQuery) && session?.sourceVideoBuf) {
        await ctx.react("⏳");
        const { audioBuf, seconds } = await buildOpusAudioBuffer(session.sourceVideoBuf, true);
        await sendAudioSticker(
          sock,
          ctx,
          msg,
          session.stickerBuf,
          session.isAnimated,
          audioBuf,
          seconds || session.seconds
        );
        clearSession(sessionKey);
        await ctx.react("✅");
        return;
      }

      const media = getTargetMedia(sock, ctx, msg);

      if (!media) {
        if (session) {
          return await ctx.reply(
            `⏳ *Sesi Audio Sticker masih aktif!*\n\n` +
              `Sekarang *reply Voice Note / audio / video* dengan *${cmd}*.\n` +
              `Batalkan dengan *${cmd} batal*`
          );
        }

        return await ctx.reply(
          `–  *S T I C K E R   A U D I O*\n\n` +
            `Support semua media *(Foto, Stiker, GIF, Video, PTV, Dokumen, VN & Audio)*.\n\n` +
            `*Cara Penggunaan:*\n` +
            `🎬 *Video/PTV* : reply dengan *${cmd}* → langsung jadi stiker bersuara (pakai suara video itu sendiri)\n` +
            `1️⃣ *Foto / stiker* : reply (atau kirim) dengan *${cmd}*\n` +
            `2️⃣ Kemudian reply *Voice Note / audio / video* dengan *${cmd}*\n\n` +
            `*Opsi Tambahan:*\n` +
            `• Custom Pack : *${cmd} Pack|Author*\n` +
            `• Crop 1:1 : *${cmd} --crop*\n` +
            `• Video, audio sendiri : *${cmd} --mute* lalu reply audionya\n` +
            `• Batal Sesi : *${cmd} batal*`
        );
      }

      // TAHAP 2: Sesi media visual aktif + reply audio / VN / video
      if (session && (media.role === "audio" || media.role === "video")) {
        await ctx.react("⏳");

        const downloadedBuf = await media.download();
        if (!Buffer.isBuffer(downloadedBuf) || downloadedBuf.length === 0) {
          throw new Error("Gagal mengunduh media audio.");
        }

        const { audioBuf, seconds } = await buildOpusAudioBuffer(
          downloadedBuf,
          media.role === "video"
        );

        await sendAudioSticker(
          sock,
          ctx,
          msg,
          session.stickerBuf,
          session.isAnimated,
          audioBuf,
          seconds || media.seconds
        );

        clearSession(sessionKey);
        await ctx.react("✅");
        return;
      }

      if (!session && media.role === "audio") {
        return await ctx.reply(
          `❌ Belum ada media visual yang disimpan.\n\n` +
            `Silakan *reply foto, stiker, atau video* terlebih dahulu dengan *${cmd}*, lalu baru reply audionya!`
        );
      }

      // TAHAP 1: Simpan media visual ke sesi 60 detik
      await ctx.react("⏳");

      const hasCrop = /(?:^|\s)--crop(?:\s|$)/i.test(rawQuery);
      const cleanMetaText = rawQuery.replace(/(?:^|\s)--(?:crop|mute)(?:\s|$)/gi, " ").trim();
      const [rawPack, rawAuthor] = cleanMetaText.split("|").map(v => v.trim());

      const visualRawBuf = await media.download();
      if (!Buffer.isBuffer(visualRawBuf) || visualRawBuf.length === 0) {
        throw new Error("Gagal mengunduh media visual.");
      }

      const { stickerBuf, isAnimated } = await buildStickerBuffer(visualRawBuf, media.kind, {
        crop: hasCrop,
        pack: rawPack,
        author: rawAuthor
      });

      // VIDEO/PTV: suaranya sudah ada di video → langsung jadi stiker bersuara, tanpa reply audio lagi.
      // (--mute = hanya simpan visual lalu reply audio sendiri; video tanpa track suara jatuh ke alur sesi.)
      if (media.role === "video" && !/(?:^|\s)--mute(?:\s|$)/i.test(rawQuery)) {
        let own = null;
        try {
          own = await buildOpusAudioBuffer(visualRawBuf, true);
        } catch (e) {
          if (!/track audio|suara/i.test(String(e?.message))) throw e;
        }
        if (own?.audioBuf) {
          clearSession(sessionKey);
          await sendAudioSticker(
            sock,
            ctx,
            msg,
            stickerBuf,
            isAnimated,
            own.audioBuf,
            own.seconds || media.seconds
          );
          await ctx.react("✅");
          return;
        }
      }

      clearSession(sessionKey);
      const timer = setTimeout(() => {
        if (sessions.delete(sessionKey)) {
          sock
            .sendMessage(
              targetChat,
              {
                text: `⌛ Sesi Audio Sticker berakhir. Reply ulang media dengan *${cmd}* untuk memulai lagi.`
              },
              { quoted: msg }
            )
            .catch(() => {});
        }
      }, SESSION_TTL_MS);

      sessions.set(sessionKey, {
        stickerBuf,
        isAnimated,
        sourceVideoBuf: media.role === "video" ? visualRawBuf : null,
        seconds: media.seconds,
        timer
      });

      await ctx.react("✅");

      const videoHint =
        media.role === "video"
          ? `\n💡 _Atau ketik *${cmd} auto* untuk memakai suara asli dari video ini._`
          : "";

      return await ctx.reply(
        `✅ *Media visual tersimpan!* (aktif 60 detik)\n\n` +
          `Sekarang *reply Voice Note / audio / video* dengan *${cmd}* untuk menjadikannya stiker bersuara.${videoHint}\n` +
          `Ketik *${cmd} batal* untuk membatalkan.`
      );
    } catch (e) {
      console.error("[STICKERAUDIO ERROR]", e);
      await ctx.react("❌");
      await ctx.reply(`❌ Gagal memproses Audio Sticker!\n\n${e?.message || e}`);
    }
  }
};

export const __test = { buildAudioStickerMessage, hasAudioStickerWireTags, installEncodeHook };
