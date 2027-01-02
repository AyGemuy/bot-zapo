import { app } from "@/core/state.js";
import path from "node:path";
import { dedupeWm } from "@/ui/brand.js";
import crypto from "node:crypto";
import fs from "node:fs";

import * as wa from "@/client/wa/index.js";
import {
  hasUnified,
  nativeForward,
  nativeOn,
  readable,
  sectionsHaveHtml
} from "@/client/rich-native.js";
import { editEnvelope, hasRichPayload, newMsgId, relayRich } from "@/client/wa/rich-relay.js";
import { lazyRequire, styleOutgoing } from "@/helper/utils/util.js";
import * as mediaFfmpeg from "@/media/ffmpeg.js";
import { fitThumb, thumb } from "@/media/thumb.js";
import { A2UI, sendA2UIWidget } from "@/ui/a2ui.js";
import * as brand from "@/ui/brand.js";
import { renderAIRichSectionsAsText, buildPlainAIRichContent } from "@/client/builders/airich-plain.js";
import { TEMPORARY } from "@/core/paths.js";

import { RT } from "@/core/runtime.js";
const Jimp = lazyRequire("jimp");
/** Ukuran thumbnail header lokasi tombol (px, persegi). */
const LOCATION_THUMB = RT.locationThumb;
const MESSAGE_BUILDER_VERSION = "4.9.1";
const CACHE_PATH = path.join(TEMPORARY, "latex_dimensions.json");
let latexCache = new Map();
try {
  if (fs.existsSync(CACHE_PATH)) {
    latexCache = new Map(JSON.parse(fs.readFileSync(CACHE_PATH, "utf-8")));
  }
} catch {}

function saveCache() {
  try {
    fs.mkdirSync(TEMPORARY, { recursive: true });
    fs.writeFileSync(CACHE_PATH, JSON.stringify([...latexCache.entries()]), "utf-8");
  } catch {}
}

function createIE(type, ie) {
  if (type == "hyperlink") {
    return {
      key: ie.key,
      metadata: {
        display_name: ie.text,
        is_trusted: ie.is_trusted ?? true,
        url: ie.url,
        __typename: "GenAIInlineLinkItem"
      }
    };
  }
  if (type == "citation") {
    return {
      key: ie.key,
      metadata: {
        reference_id: ie.reference_id,
        reference_url: ie.url,
        reference_title: ie.url,
        reference_display_name: ie.url,
        sources: [],
        __typename: "GenAISearchCitationItem"
      }
    };
  }
  if (type == "latex") {
    let fh = Number(ie.font_height) || 50;
    const lines = ie.text ? ie.text.split(/\\\\/g) : [""];
    const textLen = Math.max(...lines.map(l => l.trim().length)) || 1;
    const estimatedWidth = textLen * (fh / 1.8);
    if (estimatedWidth > 280) {
      fh = Math.max(10, Math.floor((280 * 1.8) / textLen));
    }
    const meta = {
      latex_expression: ie.text,
      font_height: fh,
      padding: Number(ie.padding) || 8,
      __typename: "GenAILatexItem"
    };
    if (ie.width && ie.height) {
      const w = Number(ie.width) || 100;
      const h = Number(ie.height) || 50;
      meta.latex_image = {
        url: ie.url,
        width: Math.max(10, Math.round((w / h) * fh)),
        height: fh
      };
    } else {
      meta.latex_image = Toolkit.resolveLatexDimensions(ie.url, fh);
    }
    return {
      key: ie.key,
      metadata: meta
    };
  }
}

function extractIE(text, { extract = true, hyperlink = true, citation = true, latex = true } = {}) {
  if (!extract) {
    return {
      text,
      ie: [],
      inline_entities: []
    };
  }
  let ie = [],
    inline_entities = [],
    result = "",
    last = 0,
    citation_index = 1,
    hyperlink_index = 0,
    latex_index = 0,
    stack = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] == "[" && text[i - 1] != "\\") {
      stack.push(i);
    } else if (text[i] == "]" && text[i - 1] != "\\") {
      if (text[i + 1] == "(" || text[i + 1] == "<") {
        const start = stack.pop();
        if (start == null) continue;
        let open = text[i + 1],
          close = open == "(" ? ")" : ">",
          type = open == "(" ? "link" : "latex",
          end = i + 2,
          depth = 1;
        while (end < text.length && depth) {
          if (text[end] == open && text[end - 1] != "\\") depth++;
          else if (text[end] == close && text[end - 1] != "\\") depth--;
          end++;
        }
        if (depth) continue;
        let raw = text.slice(start + 1, i).trim(),
          url = text.slice(i + 2, end - 1).trim(),
          key,
          tag,
          data;
        if (type == "latex") {
          if (!latex) continue;
          let txt = raw;
          let width = null,
            height = null,
            font_height = 50,
            padding = 8;
          const match = raw.match(/^(.*?)(?:\|(\d+)\|(\d+)(?:\|(\d+)(?:\|(\d+))?)?)?$/);
          if (match?.[2] && match[3]) {
            txt = match[1];
            width = Number(match[2]);
            height = Number(match[3]);
            if (match[4]) font_height = Number(match[4]);
            if (match[5]) padding = Number(match[5]);
          }
          let cleanUrl = url;
          try {
            const hashIdx = url.indexOf("#");
            if (hashIdx !== -1) {
              const params = new URLSearchParams(url.slice(Math.max(0, hashIdx + 1)));
              if (params.has("width")) width = Number(params.get("width"));
              if (params.has("height")) height = Number(params.get("height"));
              if (params.has("font_height")) font_height = Number(params.get("font_height"));
              if (params.has("padding")) padding = Number(params.get("padding"));
              cleanUrl = url.slice(0, Math.max(0, hashIdx));
            }
          } catch {}
          key = `KARL_LATEX_${latex_index++}`;
          tag = `{{${key}}}${txt || "image"}{{/${key}}}`;
          data = {
            type: "latex",
            ie: {
              key,
              text: txt,
              url: cleanUrl,
              width,
              height,
              font_height,
              padding
            }
          };
        } else if (raw) {
          if (!hyperlink) continue;
          const trusted = !url.startsWith("!");
          if (!trusted) {
            url = url.slice(1);
          }
          key = `KARL_HYPERLINK_${hyperlink_index++}`;
          tag = `{{${key}}}${raw}{{/${key}}}`;
          data = {
            type: "hyperlink",
            ie: {
              key,
              text: raw,
              url,
              is_trusted: trusted
            }
          };
        } else {
          if (!citation) continue;
          key = `KARL_CITATION_${citation_index - 1}`;
          tag = `{{${key}}}${url}{{/${key}}}`;
          data = {
            type: "citation",
            ie: {
              reference_id: citation_index++,
              key,
              text: "",
              url
            }
          };
        }
        result += text.slice(last, start) + tag;
        last = end;
        ie.push(data);
        const entity = createIE(data.type, data.ie);
        if (entity) {
          inline_entities.push(entity);
        }
        i = end - 1;
      } else {
        stack.pop();
      }
    }
  }
  result += text.slice(last);
  return {
    text: result,
    ie,
    inline_entities
  };
}
async function awaitAll(input) {
  function isPromise(v) {
    return v && typeof v.then === "function";
  }
  function isObject(v) {
    return v && typeof v === "object";
  }
  async function deep(v) {
    if (isPromise(v)) return deep(await v);
    if (Array.isArray(v)) return Promise.all(v.map(deep));
    if (isObject(v)) {
      const entries = await Promise.all(
        Object.entries(v).map(async ([k, val]) => [k, await deep(val)])
      );
      return Object.fromEntries(entries);
    }
    return v;
  }
  return deep(await input);
}
// relay rich: lihat client/wa/rich-relay.js (relay + edit susulan, satu implementasi untuk semua jalur)
class ToolkitService {
  waitAllPromises(input) {
    return awaitAll(input);
  }
  /** JSON.stringify dengan karakter non-ASCII di-escape (\\uXXXX) — dipakai unifiedResponse. */
  stringifyEscaped(obj) {
    return JSON.stringify(obj).replace(
      /[\u007f-\uffff]/g,
      c => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`
    );
  }
  constructor() {}
  extractIE(text, { extract = true, hyperlink = true, citation = true, latex = true } = {}) {
    return extractIE(text, {
      extract,
      hyperlink,
      citation,
      latex
    });
  }
  async resize(buffer, x, y, fit = "cover") {
    return await thumb(buffer, x, y, { fit, mime: "image/jpeg" });
  }
  async awaitAll(input) {
    return await awaitAll(input);
  }
  async fetchBuffer(url, options = {}, config = {}) {
    try {
      const response = await fetch(url, options);
      if (!response.ok) throw Error(`HTTP ${response.status}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (config.silent ?? true) return Buffer.alloc(0);
      throw error;
    }
  }
  async resolveLatexDimensions(url, font_height) {
    const fh = font_height || 45;
    if (latexCache.has(url)) {
      const cached = latexCache.get(url);
      const w = cached.width || 100;
      const h = cached.height || 50;
      return {
        url,
        width: Math.max(10, Math.round((w / h) * fh)),
        height: fh
      };
    }
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(3e3)
      });
      if (response.ok) {
        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        if (Jimp) {
          const image = await (typeof Jimp.read === "function" ? Jimp.read(buffer) : Jimp(buffer));
          if (image) {
            const w = image.bitmap?.width || image.getWidth?.() || 100;
            const h = image.bitmap?.height || image.getHeight?.() || 50;
            latexCache.set(url, {
              width: w,
              height: h
            });
            saveCache();
            return {
              url,
              width: Math.max(10, Math.round((w / h) * fh)),
              height: fh
            };
          }
        }
      }
    } catch (e) {
      console.error("[latex] Fetch dimensions failed, using estimation:", e.message);
    }
    let formula = "";
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.hostname === "latex.codecogs.com") {
        const query = parsedUrl.search ?? "";
        formula = decodeURIComponent(query.replace(/^\?/, ""));
        formula = formula
          .replaceAll(/\\dpi\{\d+\}/g, "")
          .replaceAll(/\\bg\{[a-zA-Z0-9#_]+\}/g, "")
          .replaceAll(/\\color\{[a-zA-Z0-9#_]+\}/g, "")
          .replaceAll(/\\space\s+/g, "")
          .trim();
      }
    } catch {}
    formula ||= url.split("/").pop() || "";
    const cleanExpr = formula.replaceAll(/\\[a-zA-Z]+/g, " ");
    const charCount = Math.max(5, cleanExpr.length);
    const estWidth = Math.max(30, charCount * 8.5);
    const estHeight =
      formula.includes("\\frac") || formula.includes("\\sum") || formula.includes("\\int")
        ? 32
        : 20;
    return {
      url,
      width: Math.max(10, Math.round((estWidth / estHeight) * fh)),
      height: fh
    };
  }
  async toUrl(_client, path, mediaType = "document") {
    if (!path) throw new Error("Url or buffer needed");
    const media = await wa.prepMedia(
      {
        [mediaType]: Buffer.isBuffer(path)
          ? path
          : {
              url: path
            }
      },
      {
        upload: _client.waUploadToServer,
        jid: "@newsletter"
      }
    );
    return Object.values(media)[0]?.url;
  }
  async resolveMedia(
    _client,
    media,
    mediaType = "image",
    {
      resolveUrl = false,
      resolveWAUrl = false,
      result = "url",
      resize = false,
      width = 300,
      height = 300
    } = {}
  ) {
    function isUrl(str) {
      return /^https?:\/\/.+/i.test(str);
    }
    function isWAUrl(str) {
      return /^https?:\/\/[^/]*\.whatsapp\.net\//i.test(str);
    }
    if (Array.isArray(media)) {
      return Promise.all(
        media.map(item =>
          Toolkit.resolveMedia(_client, item, mediaType, {
            resolveUrl,
            resolveWAUrl,
            result,
            resize,
            width,
            height
          })
        )
      );
    }
    const originalIsBuffer = Buffer.isBuffer(media);
    if (typeof media === "string" && isUrl(media)) {
      if (isWAUrl(media)) {
        if (resolveWAUrl) {
          media = await Toolkit.fetchBuffer(
            media,
            {},
            {
              silent: true
            }
          );
        } else if (!resolveUrl) {
          if (result === "url") return media;
          media = await Toolkit.fetchBuffer(
            media,
            {},
            {
              silent: true
            }
          );
        }
      } else {
        if (!resolveUrl) {
          if (result === "url") return media;
          media = await Toolkit.fetchBuffer(
            media,
            {},
            {
              silent: true
            }
          );
        } else {
          media = await Toolkit.fetchBuffer(
            media,
            {},
            {
              silent: true
            }
          );
        }
      }
    }
    if (typeof media === "string" && !isUrl(media)) {
      media = Buffer.from(media, "base64");
    }
    if (!Buffer.isBuffer(media) || !media.length) {
      return;
    }
    if (resize && Buffer.isBuffer(media)) {
      media = await Toolkit.resize(media, width, height);
    }
    if (result === "buffer") {
      return media;
    }
    if (result === "base64") {
      return media.toString("base64");
    }
    return Toolkit.toUrl(_client, media, mediaType);
  }
  getMp4Duration(buffer, { silent = true } = {}) {
    try {
      if (!Buffer.isBuffer(buffer) || buffer.length < 8) {
        if (silent) return 0;
        throw new Error("Invalid buffer");
      }
      let offset = 0;
      while (offset < buffer.length - 8) {
        const size = buffer.readUInt32BE(offset);
        if (size < 8 || offset + size > buffer.length) {
          if (silent) return 0;
          throw new Error("Invalid atom size");
        }
        const type = buffer.toString("ascii", offset + 4, offset + 8);
        if (type === "moov") {
          let moovOffset = offset + 8;
          const moovEnd = offset + size;
          while (moovOffset < moovEnd - 8) {
            const childSize = buffer.readUInt32BE(moovOffset);
            if (childSize < 8 || moovOffset + childSize > moovEnd) {
              if (silent) return 0;
              throw new Error("Invalid child atom size");
            }
            const childType = buffer.toString("ascii", moovOffset + 4, moovOffset + 8);
            if (childType === "mvhd") {
              const version = buffer.readUInt8(moovOffset + 8);
              if (version === 0) {
                const timescale = buffer.readUInt32BE(moovOffset + 20);
                const duration = buffer.readUInt32BE(moovOffset + 24);
                if (!timescale) {
                  if (silent) return 0;
                  throw new Error("Invalid timescale");
                }
                return duration / timescale;
              }
              if (version === 1) {
                const timescale = buffer.readUInt32BE(moovOffset + 32);
                const duration = Number(buffer.readBigUInt64BE(moovOffset + 36));
                if (!timescale) {
                  if (silent) return 0;
                  throw new Error("Invalid timescale");
                }
                return duration / timescale;
              }
            }
            moovOffset += childSize;
          }
        }
        offset += size;
      }
      if (silent) return 0;
      throw new Error("No mvhd found!");
    } catch (err) {
      if (silent) return 0;
      throw err;
    }
  }
  getMp4Preview(
    videoBuffer,
    { time, result = "buffer", resize = true, width = 300, height = 300, silent = true } = {}
  ) {
    return new Promise(async (resolve, reject) => {
      function fail(err) {
        if (silent) {
          return resolve(result === "base64" ? "" : Buffer.alloc(0));
        }
        return reject(err);
      }
      try {
        if (!Buffer.isBuffer(videoBuffer) || !videoBuffer.length) {
          return fail(new Error("videoBuffer tidak valid atau kosong"));
        }
        time ??= Math.min(Toolkit.getMp4Duration(videoBuffer) * 0.2, 10);
        // 1 frame PNG lewat pipa (ffmpegBuffer: antrean, timeout, biner sistem/ffmpeg-static)
        let output = await mediaFfmpeg.ffmpegBuffer(videoBuffer, [
          "-ss",
          String(time),
          "-vframes",
          "1",
          "-vcodec",
          "png",
          "-f",
          "image2pipe"
        ]);
        if (!output.length)
          return fail(new Error("Output kosong — cek format atau timestamp video"));
        if (resize) output = await Toolkit.resize(output, width, height);
        return resolve(result === "base64" ? output.toString("base64") : output);
      } catch (err) {
        return fail(err);
      }
    });
  }
}
const Toolkit = new ToolkitService();
class BaseBuilder {
  constructor() {
    this._title = "";
    this._subtitle = "";
    this._body = "";
    this._footer = "";
    this._contextInfo = {};
    this._extraPayload = {};
  }
  setTitle(title) {
    if (typeof title !== "string") {
      throw new TypeError("Title must be a string");
    }
    this._title = title;
    return this;
  }
  setSubtitle(subtitle) {
    if (typeof subtitle !== "string") {
      throw new TypeError("Subtitle must be a string");
    }
    this._subtitle = subtitle;
    return this;
  }
  setBody(body) {
    if (typeof body !== "string") {
      throw new TypeError("Body must be a string");
    }
    this._body = body;
    return this;
  }
  setFooter(footer) {
    if (typeof footer !== "string") {
      throw new TypeError("Footer must be a string");
    }
    this._footer = brand.normFooter(footer); // "bot-zapo • Shop" lama → ikut nama bot saat ini
    return this;
  }
  setContextInfo(obj) {
    if (typeof obj !== "object" || obj === null || Array.isArray(obj)) {
      throw new TypeError("ContextInfo must be a plain object");
    }
    this._contextInfo = brand.stripBrand(obj);
    return this;
  }
  /** Gaya khusus pesan ini: "neoxr", "nexray", "polos", atau id bentuk pesan mana pun. */
  gaya(id) {
    this._gaya = String(id || "").toLowerCase() || undefined;
    return this;
  }
  /** Teks menurut gaya builder ini (atau gaya aktif bot). */
  _sty(text) {
    return this._noStyle || this._gaya === "polos" ? text : styleOutgoing(text, { gaya: this._gaya });
  }
  addPayload(obj) {
    if (typeof obj !== "object" || obj === null || Array.isArray(obj)) {
      throw new TypeError("Payload must be a plain object");
    }
    Object.assign(this._extraPayload, obj);
    return this;
  }
}
let decorator = null;
/** dipasang ui/decorate.js: tampilan template untuk SEMUA pesan bertombol (header, panel) */
export function registerDecorator(fn) {
  decorator = typeof fn === "function" ? fn : null;
}
let offerProvider = null;
/** dipasang ui/offer.js: label offer untuk semua pesan bertombol (bila diaktifkan) */
export function registerOffer(fn) {
  offerProvider = typeof fn === "function" ? fn : null;
}

let formatProvider = null;
/** dipasang ui/button-format.js: format tombol global (auto | cta | legacy) */
export function registerButtonLook(provider) {
  lookProvider = provider;
}
let lookProvider = null;
export function registerButtonFormat(fn) {
  formatProvider = typeof fn === "function" ? fn : null;
}
function formatOf(override) {
  if (override) return override;
  try {
    return formatProvider?.() ?? "auto";
  } catch {
    return "auto";
  }
}
const parseParams = s => {
  try {
    return typeof s === "string" ? JSON.parse(s || "{}") : (s ?? {});
  } catch {
    return {};
  }
};

class Button extends BaseBuilder {
  constructor(client) {
    super();
    if (!client) {
      throw new Error("Socket is required");
    }
    this._client = client;
    this._buttons = [];
    this._data;
    this._currentSelectionIndex = -1;
    this._currentSectionIndex = -1;
    this._params = {};
  }
  setVideo(path, options = {}) {
    if (!path) throw new Error("Url or buffer needed");
    this._data = {
      video: Buffer.isBuffer(path) || (path && typeof path === "object") ? path : { url: path },
      ...options
    };
    return this;
  }
  setImage(path, options = {}) {
    if (!path) throw new Error("Url or buffer needed");
    this._data = {
      image: Buffer.isBuffer(path) || (path && typeof path === "object") ? path : { url: path },
      ...options
    };
    return this;
  }
  setDocument(path, options = {}) {
    if (!path) throw new Error("Url or buffer needed");
    Buffer.isBuffer(path)
      ? (this._data = {
          document: path,
          ...options
        })
      : (this._data = {
          document: {
            url: path
          },
          ...options
        });
    return this;
  }
  setMedia(obj) {
    if (typeof obj !== "object" || obj === null || Array.isArray(obj)) {
      throw new TypeError("Media must be a plain object");
    }
    this._data = obj;
    return this;
  }
  async setLocation(thumbnail, name = "", address = "") {
    let jpegThumbnail = null;
    if (thumbnail) {
      const buf = Buffer.isBuffer(thumbnail)
        ? thumbnail
        : await Toolkit.fetchBuffer(
            thumbnail,
            {},
            {
              silent: true
            }
          );
      if (buf.length > 0) {
        jpegThumbnail = await fitThumb(buf, LOCATION_THUMB, RT.locationThumbMaxKB);
      }
    }
    this._data = {
      headerType: 6,
      locationMessage: {
        degreesLatitude: 0,
        degreesLongitude: 0,
        name,
        address,
        jpegThumbnail
      }
    };
    return this;
  }
  loadFrom(msg) {
    if (!msg) throw new Error("interactiveMessage needed");
    if (!msg.interactiveMessage) throw new Error("interactiveMessage not found");

    const { interactiveMessage, ...extraPayload } = msg;
    const iM = interactiveMessage;
    const header = iM.header || {};
    const nativeFlow = iM.nativeFlowMessage || {};

    this._title = header.title || "";
    this._subtitle = header.subtitle || "";
    this._body = iM.body?.text || "";
    this._footer = iM.footer?.text || "";
    this._contextInfo = iM.contextInfo || {};
    this._extraPayload = extraPayload;

    this._buttons = Array.isArray(nativeFlow.buttons)
      ? nativeFlow.buttons.map(button => ({
          ...button,
          buttonParamsJson:
            typeof button.buttonParamsJson === "string"
              ? button.buttonParamsJson
              : JSON.stringify(button.buttonParamsJson || {})
        }))
      : [];

    this._data = header.imageMessage
      ? { imageMessage: header.imageMessage }
      : header.videoMessage
        ? { videoMessage: header.videoMessage }
        : header.documentMessage
          ? { documentMessage: header.documentMessage }
          : header.productMessage
            ? { productMessage: header.productMessage }
            : undefined;

    this._params = {};

    if (typeof nativeFlow.messageParamsJson === "string") {
      try {
        this._params = JSON.parse(nativeFlow.messageParamsJson || "{}");
      } catch {
        this._params = {};
      }
    } else if (nativeFlow.messageParamsJson && typeof nativeFlow.messageParamsJson === "object") {
      this._params = { ...nativeFlow.messageParamsJson };
    }

    this._currentSelectionIndex = this._buttons.findLastIndex(
      button => button.name === "single_select"
    );

    this._currentSectionIndex = -1;

    if (this._currentSelectionIndex !== -1) {
      try {
        const button = this._buttons[this._currentSelectionIndex];
        const params = JSON.parse(button.buttonParamsJson || "{}");

        if (Array.isArray(params.sections) && params.sections.length) {
          this._currentSectionIndex = params.sections.length - 1;
        }
      } catch {
        this._currentSelectionIndex = -1;
        this._currentSectionIndex = -1;
      }
    }

    return this;
  }
  clearButtons() {
    this._buttons = [];
    return this;
  }
  setParams(obj) {
    this._params = obj;
    return this;
  }
  setBottomSheet({ listTitle = "Menu", buttonTitle = "Menu", limit = 1, dividers = [1] } = {}) {
    this._params = { ...this._params, bottom_sheet: { in_thread_buttons_limit: limit, divider_indices: dividers, list_title: listTitle, button_title: buttonTitle } };
    return this;
  }
  setLimitedTimeOffer({ text, url = "", code = "", expiresAt } = {}) {
    if (!text) throw new TypeError("setLimitedTimeOffer() requires text");
    const end = expiresAt ? { expiration_time: Math.floor(new Date(expiresAt).getTime() / 1000) } : {};
    this._params = { ...this._params, limited_time_offer: { text, url, copy_code: code, ...end } };
    return this;
  }
  getButtonNames() {
    return this._buttons.map(b => b.name);
  }
  addButton(name, params) {
    this._buttons.push({
      name,
      buttonParamsJson: typeof params === "string" ? params : JSON.stringify(params)
    });
    return this;
  }
  makeRow(header = "", title = "", description = "", id = "") {
    if (this._currentSelectionIndex === -1 || this._currentSectionIndex === -1) {
      throw new Error("You need to create a selection and a section first");
    }
    const buttonParams = JSON.parse(this._buttons[this._currentSelectionIndex].buttonParamsJson);
    buttonParams.sections[this._currentSectionIndex].rows.push({
      header,
      title,
      description,
      id
    });
    this._buttons[this._currentSelectionIndex].buttonParamsJson = JSON.stringify(buttonParams);
    return this;
  }
  makeSection(title = "", highlight_label = "") {
    if (this._currentSelectionIndex === -1) {
      throw new Error("You need to create a selection first");
    }
    const buttonParams = JSON.parse(this._buttons[this._currentSelectionIndex].buttonParamsJson);
    buttonParams.sections.push({
      title,
      highlight_label,
      rows: []
    });
    this._currentSectionIndex = buttonParams.sections.length - 1;
    this._buttons[this._currentSelectionIndex].buttonParamsJson = JSON.stringify(buttonParams);
    return this;
  }
  addSelection(title, options = {}) {
    this._buttons.push({
      ...options,
      name: "single_select",
      buttonParamsJson: JSON.stringify({
        title,
        sections: []
      })
    });
    this._currentSelectionIndex = this._buttons.length - 1;
    this._currentSectionIndex = -1;
    return this;
  }
  /** tombol in-app (inapp_signup); tanpa argumen → buttonParamsJson "{}" */
  addInApp(params = {}) {
    return this.addButton("inapp_signup", params);
  }
  /** header kartu produk: gambar diunggah lalu dibungkus productMessage */
  async setProduct({
    image,
    title = "",
    description = "",
    url = "",
    owner = "0@s.whatsapp.net"
  } = {}) {
    try {
      const { imageMessage } = await wa.prepMedia(
        { image: Buffer.isBuffer(image) ? image : { url: image } },
        { upload: this._client.waUploadToServer }
      );
      this._data = {
        productMessage: {
          product: { productImage: imageMessage, title, description, url, productImageCount: 1 },
          businessOwnerJid: owner
        }
      };
    } catch (e) {
      console.warn("[button] gambar produk gagal diunggah, dikirim tanpa header:", e?.message || e);
    }
    return this;
  }
  addReply(display_text = "", id = "", options = {}) {
    this._buttons.push({
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text,
        id,
        ...options
      })
    });
    return this;
  }
  addCall(display_text = "", id = "", options = {}) {
    this._buttons.push({
      name: "cta_call",
      buttonParamsJson: JSON.stringify({
        display_text,
        id,
        ...options
      })
    });
    return this;
  }
  addReminder(display_text = "", id = "", options = {}) {
    this._buttons.push({
      name: "cta_reminder",
      buttonParamsJson: JSON.stringify({
        display_text,
        id,
        ...options
      })
    });
    return this;
  }
  addCancelReminder(display_text = "", id = "", options = {}) {
    this._buttons.push({
      name: "cta_cancel_reminder",
      buttonParamsJson: JSON.stringify({
        display_text,
        id,
        ...options
      })
    });
    return this;
  }
  addAddress(display_text = "", id = "", options = {}) {
    this._buttons.push({
      name: "address_message",
      buttonParamsJson: JSON.stringify({
        display_text,
        id,
        ...options
      })
    });
    return this;
  }
  addLocation(options = {}) {
    this._buttons.push({
      name: "send_location",
      buttonParamsJson: JSON.stringify(options)
    });
    return this;
  }
  addUrl(display_text = "", url = "", webview_interaction = false, options = {}) {
    this._buttons.push({
      ...options,
      name: "cta_url",
      buttonParamsJson: JSON.stringify({
        display_text,
        url,
        webview_interaction,
        ...options
      })
    });
    return this;
  }
  addCopy(display_text = "", copy_code = "", options = {}) {
    this._buttons.push({
      name: "cta_copy",
      buttonParamsJson: JSON.stringify({
        display_text,
        copy_code,
        ...options
      })
    });
    return this;
  }
  addOpenWebview(title = "", url = "", options = {}) {
    if (!title || !url) {
      throw new TypeError("addOpenWebview(title, url) requires both a title and a url");
    }
    this._buttons.push({
      name: "open_webview",
      buttonParamsJson: JSON.stringify({
        title,
        link: {
          url
        },
        ...options
      })
    });
    return this;
  }
  addCatalog(display_text = "", options = {}) {
    this._buttons.push({
      name: "cta_catalog",
      buttonParamsJson: JSON.stringify({
        ...(display_text
          ? {
              display_text
            }
          : {}),
        ...options
      })
    });
    return this;
  }
  addViewCatalog(options = {}) {
    this._buttons.push({
      name: "automated_greeting_message_view_catalog",
      buttonParamsJson: JSON.stringify(options)
    });
    return this;
  }
  addCallPermission(display_text = "", options = {}) {
    this._buttons.push({
      name: "call_permission_request",
      buttonParamsJson: JSON.stringify({
        ...(display_text
          ? {
              display_text
            }
          : {}),
        ...options
      })
    });
    return this;
  }
  addPaymentInfo(payload = {}) {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
      throw new TypeError("addPaymentInfo(payload) requires a plain object");
    }
    this._buttons.push({
      name: "payment_info",
      buttonParamsJson: JSON.stringify(payload)
    });
    return this;
  }
  addReviewAndPay(payload = {}) {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
      throw new TypeError("addReviewAndPay(payload) requires a plain object");
    }
    this._buttons.push({
      name: "review_and_pay",
      buttonParamsJson: JSON.stringify(payload)
    });
    return this;
  }
  addTransactionDetails(payload = {}) {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
      throw new TypeError("addTransactionDetails(payload) requires a plain object");
    }
    this._buttons.push({
      name: "wa_payment_transaction_details",
      buttonParamsJson: JSON.stringify(payload)
    });
    return this;
  }
  addMultiProduct(payload = {}) {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
      throw new TypeError("addMultiProduct(payload) requires a plain object");
    }
    this._buttons.push({
      name: "mpm",
      buttonParamsJson: JSON.stringify(payload)
    });
    return this;
  }
  addPaymentKeyInfo(payload = {}) {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload))
      throw new TypeError("addPaymentKeyInfo(payload) requires a plain object");
    this._buttons.push({
      name: "payment_key_info",
      buttonParamsJson: JSON.stringify(payload)
    });
    return this;
  }
  addBookingConfirmation(payload = {}) {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload))
      throw new TypeError("addBookingConfirmation(payload) requires a plain object");
    this._buttons.push({
      name: "booking_confirmation",
      buttonParamsJson: JSON.stringify(payload)
    });
    return this;
  }
  addCardMessage(payload = {}) {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload))
      throw new TypeError("addCardMessage(payload) requires a plain object");
    this._buttons.push({
      name: "card_message",
      buttonParamsJson: JSON.stringify(payload)
    });
    return this;
  }
  addOrderDetails(payload = {}) {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload))
      throw new TypeError("addOrderDetails(payload) requires a plain object");
    this._buttons.push({
      name: "order_details",
      buttonParamsJson: JSON.stringify(payload)
    });
    return this;
  }
  addOrderStatus(payload = {}) {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload))
      throw new TypeError("addOrderStatus(payload) requires a plain object");
    this._buttons.push({
      name: "order_status",
      buttonParamsJson: JSON.stringify(payload)
    });
    return this;
  }
  addPaymentStatus(payload = {}) {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload))
      throw new TypeError("addPaymentStatus(payload) requires a plain object");
    this._buttons.push({
      name: "payment_status",
      buttonParamsJson: JSON.stringify(payload)
    });
    return this;
  }
  addPaymentMethod(payload = {}) {
    if (typeof payload !== "object" || payload === null || Array.isArray(payload))
      throw new TypeError("addPaymentMethod(payload) requires a plain object");
    this._buttons.push({
      name: "payment_method",
      buttonParamsJson: JSON.stringify(payload)
    });
    return this;
  }
  addTrackOrder(id, display_text = "🚚 Track order") {
    if (!id) throw new TypeError("addTrackOrder(id) requires a non-empty id");
    this._buttons.push({
      name: "track_order",
      buttonParamsJson: JSON.stringify({
        id,
        display_text
      })
    });
    return this;
  }
  addReorder(id, display_text = "🔁 Reorder") {
    if (!id) throw new TypeError("addReorder(id) requires a non-empty id");
    this._buttons.push({
      name: "reorder",
      buttonParamsJson: JSON.stringify({
        id,
        display_text
      })
    });
    return this;
  }
  addCancelOrder(id, display_text = "❌ Cancel order") {
    if (!id) throw new TypeError("addCancelOrder(id) requires a non-empty id");
    this._buttons.push({
      name: "cancel_order",
      buttonParamsJson: JSON.stringify({
        id,
        display_text
      })
    });
    return this;
  }
  addClearChat() {
    this._buttons.push({
      name: "clear_chat",
      buttonParamsJson: "{}"
    });
    return this;
  }
  addNavigateToScreen(screen, data = {}) {
    if (!screen) throw new TypeError("addNavigateToScreen(screen) requires a non-empty screen");
    this._buttons.push({
      name: "navigateToScreen",
      buttonParamsJson: JSON.stringify({
        screen_name: screen,
        data
      })
    });
    return this;
  }
  addFlow(flow = {}, display_text = "") {
    if (typeof flow !== "object" || flow === null || Array.isArray(flow) || !flow.id)
      throw new TypeError("addFlow(flow) requires a plain object with flow.id");
    this._buttons.push({
      name: "flow_action",
      buttonParamsJson: JSON.stringify({
        flow_message_version: flow.version || "3",
        flow_id: flow.id,
        flow_cta: display_text || flow.cta || "Continue",
        flow_action: flow.action || "navigate",
        flow_action_payload: flow.actionPayload || {
          screen: flow.screen || "WELCOME",
          data: flow.data ?? {}
        }
      })
    });
    return this;
  }
  addVoiceCall(id, display_text = "📞 Voice call") {
    if (!id) throw new TypeError("addVoiceCall(id) requires a non-empty id");
    this._buttons.push({
      name: "voice_call",
      buttonParamsJson: JSON.stringify({
        display_text,
        id
      })
    });
    return this;
  }
  addVideoCall(id, display_text = "🎥 Video call") {
    if (!id) throw new TypeError("addVideoCall(id) requires a non-empty id");
    this._buttons.push({
      name: "video_call_button",
      buttonParamsJson: JSON.stringify({
        display_text,
        id
      })
    });
    return this;
  }
  setBloksWidget(
    tree,
    {
      uuid = crypto.randomUUID(),
      catalogId = "https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json",
      surfaceId,
      version = "v0.9"
    } = {}
  ) {
    const components = [];
    const ctx = {
      n: 0,
      refs: new Map(),
      pending: []
    };
    function flatten(t, out, id = "root") {
      if (!t || typeof t !== "object")
        throw new TypeError('setBloksWidget: every node needs a "component" type');
      const { component, children, child, ref, ...rest } = t;
      if (typeof component !== "string" || !component)
        throw new TypeError('setBloksWidget: every node needs a "component" type');
      const node = {
        id,
        component
      };
      for (const [k, v] of Object.entries(rest)) {
        if (v && typeof v === "object" && typeof v.$ref === "string") {
          node[k] = null;
          ctx.pending.push({
            node,
            key: k,
            refName: v.$ref
          });
        } else if (
          v &&
          typeof v === "object" &&
          !Array.isArray(v) &&
          typeof v.component === "string"
        ) {
          node[k] = flatten(v, out, `n${ctx.n++}`);
        } else {
          node[k] = v;
        }
      }
      if (Array.isArray(children))
        node.children = children.map(c => flatten(c, out, `n${ctx.n++}`));
      else if (child) node.child = flatten(child, out, `n${ctx.n++}`);
      if (ref) ctx.refs.set(ref, id);
      out.push(node);
      return id;
    }
    flatten(tree, components);
    for (const { node, key, refName } of ctx.pending) {
      const resolved = ctx.refs.get(refName);
      if (!resolved) throw new Error(`setBloksWidget: ref "${refName}" not declared`);
      node[key] = resolved;
    }
    this._bloksWidget = {
      uuid,
      data: JSON.stringify({
        version,
        createSurface: {
          surfaceId: surfaceId ?? `starcore-widget=${uuid}`,
          catalogId,
          components
        }
      }),
      type: "im_a2ui"
    };
    return this;
  }
  setTapTargetConfiguration({
    title = "",
    description = "",
    canonical_url = "",
    domain = "",
    buttonIndex = 0
  } = {}) {
    this._params = {
      ...this._params,
      tap_target_configuration: {
        title,
        description,
        canonical_url,
        domain,
        buttonIndex
      }
    };
    return this;
  }
  paramsList = {
    limited_time_offer: {
      text: "string",
      url: "string",
      copy_code: "string",
      expiration_time: "number"
    },
    bottom_sheet: {
      in_thread_buttons_limit: "number",
      divider_indices: ["number"],
      list_title: "string",
      button_title: "string"
    },
    tap_target_configuration: {
      title: "string",
      description: "string",
      canonical_url: "string",
      domain: "string",
      buttonIndex: "number"
    }
  };
  _withOffer() {
    const params = this._params ?? {};
    if (params.limited_time_offer || !this._buttons.length) return params;
    let offer = null;
    try {
      offer = offerProvider?.();
    } catch {}
    // offer yang dipasang manual lewat setLimitedTimeOffer() menang atas offer global
    return offer ? { limited_time_offer: offer, ...params } : params;
  }
  async toCard() {
    // bodi & judul ikut tema/font/rapikan-sintaks dashboard (footer = merek, dibiarkan polos); { noStyle:true } melewati
    const sty = t => this._sty(t);
    if (decorator && !this._noDecor) await decorator(this);
    // unggah header media; bila tetap gagal (mis. 400 / koneksi lambat) kirim tanpa media agar pesan tombol tetap sampai
    let media = {};
    let hasMedia = !!this._data;
    if (this._data) {
      try {
        media = await wa.prepMedia(this._data, { upload: this._client.waUploadToServer });
      } catch (e) {
        if (String(e).includes("Invalid media type")) media = this._data;
        else {
          console.warn(
            "[button] media header gagal diunggah, dikirim tanpa media:",
            e?.message || e
          );
          media = {};
          hasMedia = false;
        }
      }
    }
    return {
      body: {
        text: sty(this._body)
      },
      footer: {
        text: this._footer
      },
      header: {
        title: sty(this._title),
        subtitle: this._subtitle,
        hasMediaAttachment: hasMedia,
        ...media
      },
      nativeFlowMessage: {
        messageParamsJson: JSON.stringify(this._withOffer()),
        buttons: lookProvider ? lookProvider.buttons(this._buttons) : this._buttons
      }
    };
  }
  async build(jid, { mentions, noStyle, ...options } = {}) {
    if (noStyle !== undefined) this._noStyle = Boolean(noStyle);
    const message = await this.toCard();
    const contextInfo = {
      ...this._contextInfo
    };
    if (mentions?.length) contextInfo.mentionedJid = mentions;
    return wa.buildMsg(
      jid,
      {
        ...this._extraPayload,
        interactiveMessage: {
          ...message,
          ...(this._bloksWidget
            ? {
                bloksWidget: this._bloksWidget
              }
            : {}),
          contextInfo
        }
      },
      {
        ...options
      }
    );
  }
  /** versi buttonsMessage; null bila ada isi yang tidak didukung format legacy */
  _asLegacy() {
    if (this._bloksWidget || this._data?.productMessage || !this._buttons.length) return null;
    const buttons = [];
    let replies = 0;
    for (const [i, b] of this._buttons.entries()) {
      if (!b.name) continue; // penanda mendatar tidak ada di buttonsMessage
      const p = parseParams(b.buttonParamsJson);
      if (b.name === "quick_reply") {
        replies++;
        buttons.push({
          buttonId: String(p.id ?? p.display_text ?? i),
          buttonText: {
            displayText: lookProvider
              ? lookProvider.label(p.display_text ?? "")
              : String(p.display_text ?? "")
          },
          type: 1
        });
      } else if (b.name === "single_select" && p.sections?.length) {
        buttons.push({
          buttonId: `list_${i}`,
          buttonText: {
            displayText: lookProvider
              ? lookProvider.label(p.title || "Pilih")
              : String(p.title || "Pilih")
          },
          type: 2,
          nativeFlowInfo: { name: "single_select", paramsJson: b.buttonParamsJson }
        });
      } else return null;
    }
    if (replies > 3 || buttons.length > 4) return null;
    const v2 = new ButtonV2(this._client);
    v2._body = this._body;
    v2._footer = this._footer;
    v2._contextInfo = this._contextInfo;
    v2._extraPayload = this._extraPayload;
    v2._noStyle = this._noStyle;
    const d = this._data;
    if (d?.locationMessage) {
      v2._title = d.locationMessage.name;
      v2._subtitle = d.locationMessage.address;
      v2._rawThumb = v2._image = d.locationMessage.jpegThumbnail || undefined;
    } else if (d) {
      const kind = Object.keys(HEADER_TYPE).find(k => d[`${k}Message`]);
      v2._data = kind ? { headerType: HEADER_TYPE[kind], ...d } : d;
      if (this._title) v2._body = `*${this._title}*\n\n${this._body ?? ""}`;
    } else {
      v2._data = this._title ? { headerType: 2, text: this._title } : { headerType: 1 };
    }
    for (const b of buttons) v2.addRawButton(b);
    return v2;
  }
  async send(jid, { noStyle, buttonFormat, ...options } = {}) {
    if (noStyle !== undefined) this._noStyle = Boolean(noStyle);
    this._body = dedupeWm(this._body, this._footer);
    if (formatOf(buttonFormat) === "legacy") {
      const v2 = this._asLegacy();
      if (v2) return v2.send(jid, { ...options, buttonFormat: "legacy" });
    }
    const msg = await this.build(jid, { ...options, noStyle });
    const relayOpts = {
      additionalNodes: [
        {
          tag: "biz",
          attrs: {},
          content: [
            {
              tag: "interactive",
              attrs: {
                type: "native_flow",
                v: "1"
              },
              content: [
                {
                  tag: "native_flow",
                  attrs: {
                    v: "9",
                    name: "mixed"
                  }
                }
              ]
            }
          ]
        }
      ],
      ...options
    };
    return await relayRich(this._client, msg.key.remoteJid, msg, relayOpts);
  }
  setButton(name, params) {
    return this.addButton(name, params);
  }
  async run(jid, sock, options = {}) {
    return this.send(jid, options);
  }
}
const HEADER_TYPE = { document: 3, image: 4, video: 5 };
class ButtonV2 extends BaseBuilder {
  constructor(client) {
    super();
    if (!client) {
      throw new Error("Socket is required");
    }
    this._client = client;
    this._image;
    this._data;
    this._buttons = [];
  }
  addButton(displayText = "", buttonId = crypto.randomUUID()) {
    this._buttons.push({
      buttonId,
      buttonText: {
        displayText
      },
      type: 1
    });
    return this;
  }
  addRawButton(obj) {
    if (typeof obj !== "object" || obj === null || Array.isArray(obj)) {
      throw new TypeError("Buttons must be a plain object");
    }
    this._buttons.push(obj);
    return this;
  }
  loadFrom(msg) {
    if (!msg) throw new Error("buttonsMessage needed");
    if (!msg.buttonsMessage) throw new Error("buttonsMessage not found");

    const { buttonsMessage, ...extraPayload } = msg;
    const bM = buttonsMessage;
    const location = bM.locationMessage || {};

    this._title = location.name || "";
    this._subtitle = location.address || "";
    this._body = bM.contentText || "";
    this._footer = bM.footerText || "";
    this._contextInfo = bM.contextInfo || {};
    this._extraPayload = extraPayload;

    this._buttons = Array.isArray(bM.buttons)
      ? bM.buttons.map(button => ({
          ...button,
          ...(button.nativeFlowInfo
            ? {
                nativeFlowInfo: {
                  ...button.nativeFlowInfo,
                  paramsJson:
                    typeof button.nativeFlowInfo.paramsJson === "string"
                      ? button.nativeFlowInfo.paramsJson
                      : JSON.stringify(button.nativeFlowInfo.paramsJson || {})
                }
              }
            : {})
        }))
      : [];

    this._image = location.jpegThumbnail || undefined;

    if (!this._image && bM.locationMessage) {
      this._image = undefined;
    }

    if (!bM.locationMessage && bM.headerType === 6) {
      this._image = undefined;
    }

    this._data = Object.keys(bM).reduce((data, key) => {
      if (
        ![
          "contentText",
          "footerText",
          "contextInfo",
          "buttons",
          "headerType",
          "locationMessage",
          "viewOnce"
        ].includes(key)
      ) {
        data[key] = bM[key];
      }
      return data;
    }, {});

    if (!Object.keys(this._data).length) {
      this._data = undefined;
    }

    return this;
  }
  /** Thumbnail JPEG siap pakai (Buffer / base64) — dikirim apa adanya, tanpa resize. */
  setRawThumbnail(thumbnail) {
    if (!thumbnail) throw new Error("Thumbnail needed");
    this._rawThumb = Buffer.isBuffer(thumbnail)
      ? thumbnail
      : Buffer.from(String(thumbnail), "base64");
    this._image = this._rawThumb;
    return this;
  }
  setThumbnail(path) {
    if (!path) throw new Error("Url or buffer needed");
    this._image = path;
    return this;
  }
  setImage(source, options = {}) {
    return this._setHeader("image", source, options);
  }
  setVideo(source, options = {}) {
    return this._setHeader("video", source, options);
  }
  setDocument(source, options = {}) {
    return this._setHeader("document", source, options);
  }
  _setHeader(kind, source, options) {
    if (!source) throw new Error("Url or buffer needed");
    // sudah berupa pesan media jadi (hasil unggah) → pakai apa adanya
    if (source.directPath)
      this._data = { headerType: HEADER_TYPE[kind], [`${kind}Message`]: source };
    else
      this._data = {
        [kind]: Buffer.isBuffer(source) || typeof source === "object" ? source : { url: source },
        ...options
      };
    return this;
  }
  async _resolveHeader() {
    const kind = Object.keys(HEADER_TYPE).find(k => this._data?.[k] != null);
    if (!kind) return this._data;
    try {
      const media = await wa.prepMedia(this._data, { upload: this._client.waUploadToServer });
      return { headerType: HEADER_TYPE[kind], ...media };
    } catch (e) {
      console.warn("[button] media header gagal diunggah, dikirim tanpa media:", e?.message || e);
      return undefined; // jatuh ke header lokasi agar tombol tetap terkirim
    }
  }
  setMedia(obj) {
    if (typeof obj !== "object" || obj === null || Array.isArray(obj)) {
      throw new TypeError("Media must be a plain object");
    }
    this._data = obj;
    return this;
  }
  async setLocation(thumbnail, name = "", address = "") {
    let jpegThumbnail = null;
    if (thumbnail) {
      const buf = Buffer.isBuffer(thumbnail)
        ? thumbnail
        : await Toolkit.fetchBuffer(
            thumbnail,
            {},
            {
              silent: true
            }
          );
      if (buf.length > 0) {
        jpegThumbnail = await fitThumb(buf, LOCATION_THUMB, RT.locationThumbMaxKB);
      }
    }
    this._title = name;
    this._subtitle = address;
    this._image = jpegThumbnail;
    return this;
  }
  async build(jid, { mentions, ...options } = {}) {
    const _thumbnail = this._rawThumb
      ? this._rawThumb
      : this._image
        ? await Toolkit.resize(
            Buffer.isBuffer(this._image)
              ? this._image
              : await Toolkit.fetchBuffer(
                  this._image,
                  {},
                  {
                    silent: true
                  }
                ),
            150,
            150
          )
        : null;
    const contextInfo = {
      ...this._contextInfo
    };
    if (mentions?.length) contextInfo.mentionedJid = mentions;
    const header = await this._resolveHeader();
    const msg = wa.buildMsg(
      jid,
      {
        ...this._extraPayload,
        buttonsMessage: {
          contentText: this._sty(this._body),
          footerText: this._footer,
          ...(header || {
            headerType: 6,
            locationMessage: {
              degreesLatitude: Number(app.config?.location?.latitude ?? 0),
              degreesLongitude: Number(app.config?.location?.longitude ?? 0),
              name: this._title || app.config?.name || "Bot",
              address: this._subtitle || app.config?.location?.address || app.config?.author?.name || "",
              jpegThumbnail: _thumbnail
            }
          }),
          viewOnce: true,
          contextInfo,
          // tombol daftar memakai type 1 + nativeFlowInfo
          buttons: this._buttons.map(b => (b.nativeFlowInfo ? { ...b, type: 1 } : b))
        }
      },
      {
        ...options
      }
    );
    return msg;
  }
  /** versi interactiveMessage (CTA) dari buttonsMessage ini */
  async _asInteractive() {
    const card = new Button(this._client);
    card._body = this._body;
    card._footer = this._footer;
    card._contextInfo = this._contextInfo;
    card._extraPayload = this._extraPayload;
    card._noStyle = this._noStyle;
    const d = this._data;
    const hasMedia = d && Object.keys(HEADER_TYPE).some(k => d[k] != null || d[`${k}Message`]);
    if (hasMedia) {
      const { headerType: _h, ...media } = d;
      card._data = media;
    } else if (d?.text) {
      card._title = d.text;
    } else if (!d) {
      await card.setLocation(
        this._rawThumb ?? this._image,
        this._title ?? "",
        this._subtitle ?? ""
      );
    }
    for (const b of this._buttons) {
      if (b.nativeFlowInfo)
        card.addButton(b.nativeFlowInfo.name, parseParams(b.nativeFlowInfo.paramsJson));
      else
        card.addButton("quick_reply", {
          display_text: b.buttonText?.displayText ?? "",
          id: b.buttonId
        });
    }
    return card;
  }
  async send(jid, { buttonFormat, ...options } = {}) {
    if (this._buttons.length < 1) throw new Error("ButtonV2 requires at least one button");
    this._body = dedupeWm(this._body, this._footer);
    if (formatOf(buttonFormat) === "cta") {
      const card = await this._asInteractive();
      return card.send(jid, { ...options, buttonFormat: "cta" });
    }
    const msg = await this.build(jid, options);
    await this._client.relayMessage(msg.key.remoteJid, msg.message, {
      messageId: msg.key.id,
      additionalNodes: [
        {
          tag: "biz",
          attrs: {},
          content: [
            {
              tag: "interactive",
              attrs: {
                type: "native_flow",
                v: "1"
              },
              content: [
                {
                  tag: "native_flow",
                  attrs: {
                    v: "9",
                    name: "mixed"
                  }
                }
              ]
            }
          ]
        }
      ],
      ...options
    });
    return msg;
  }
  async run(jid, sock, options = {}) {
    return this.send(jid, options);
  }
}
class Carousel extends BaseBuilder {
  constructor(client) {
    super();
    if (!client) {
      throw new Error("Socket is required");
    }
    this._client = client;
    this._cards = [];
  }
  loadFrom(msg) {
    if (!msg) throw new Error("interactiveMessage needed");
    if (!msg.interactiveMessage) throw new Error("interactiveMessage not found");

    const { interactiveMessage, ...extraPayload } = msg;
    const iM = interactiveMessage;
    const carousel = iM.carouselMessage || {};

    this._body = iM.body?.text || "";
    this._footer = iM.footer?.text || "";
    this._contextInfo = iM.contextInfo || {};
    this._extraPayload = extraPayload;

    this._cards = Array.isArray(carousel.cards)
      ? carousel.cards.map(card => ({
          ...card,
          header: {
            ...(card.header || {}),
            hasMediaAttachment: !!card.header?.hasMediaAttachment,
            ...(card.header?.imageMessage ? { imageMessage: card.header.imageMessage } : {}),
            ...(card.header?.videoMessage ? { videoMessage: card.header.videoMessage } : {})
          },
          body: {
            text: card.body?.text || ""
          },
          footer: {
            text: card.footer?.text || ""
          },
          nativeFlowMessage: {
            ...(card.nativeFlowMessage || {}),
            buttons: Array.isArray(card.nativeFlowMessage?.buttons)
              ? card.nativeFlowMessage.buttons.map(button => ({
                  ...button,
                  buttonParamsJson:
                    typeof button.buttonParamsJson === "string"
                      ? button.buttonParamsJson
                      : JSON.stringify(button.buttonParamsJson || {})
                }))
              : [],
            messageParamsJson:
              typeof card.nativeFlowMessage?.messageParamsJson === "string"
                ? card.nativeFlowMessage.messageParamsJson
                : JSON.stringify(card.nativeFlowMessage?.messageParamsJson || {})
          }
        }))
      : [];

    return this;
  }
  addCards(cards) {
    return this.addCard(cards);
  }
  clearCards() {
    this._cards = [];
    return this;
  }
  countCards() {
    return this._cards.length;
  }
  getCards() {
    return [...this._cards];
  }
  addCard(card) {
    const cards = Array.isArray(card) ? card : [card];
    const baseIndex = this._cards.length;
    for (const [index, c] of cards.entries()) {
      if (!c?.header?.hasMediaAttachment) {
        throw new Error(`Card [${baseIndex + index}] must include an image or video in header`);
      }
    }
    this._cards.push(...cards);
    return this;
  }
  build(jid, { ...options } = {}) {
    return wa.buildMsg(
      jid,
      {
        ...this._extraPayload,
        interactiveMessage: {
          header: {
            hasMediaAttachment: false
          },
          body: {
            text: this._sty(this._body)
          },
          footer: {
            text: this._footer
          },
          contextInfo: this._contextInfo,
          carouselMessage: {
            cards: this._cards
          }
        }
      },
      {
        ...options
      }
    );
  }
  async send(jid, { ...options } = {}) {
    const msg = this.build(jid, options);
    await this._client.relayMessage(msg.key.remoteJid, msg.message, {
      messageId: msg.key.id,
      additionalNodes: [
        {
          tag: "biz",
          attrs: {},
          content: [
            {
              tag: "interactive",
              attrs: {
                type: "native_flow",
                v: "1"
              },
              content: [
                {
                  tag: "native_flow",
                  attrs: {
                    v: "9",
                    name: "mixed"
                  }
                }
              ]
            }
          ]
        }
      ],
      ...options
    });
    return msg;
  }
  async run(jid, sock, options = {}) {
    return this.send(jid, options);
  }
}
/** Pembantu layout/tabel/kode untuk pesan rich (instance, tanpa static) — dipakai AIRich & serialize. */
class RichLayout {
  newLayout(name, data, extra = {}) {
    return {
      ...extra,
      view_model: {
        [Array.isArray(data) ? "primitives" : "primitive"]: data,
        __typename: `GenAI${name}LayoutViewModel`
      }
    };
  }
  async sendSupportPayload(
    client,
    jid,
    text,
    {
      ticketId = crypto.randomUUID(),
      isAiMessage = true,
      shouldShowSystemMessage = true,
      version = 1
    } = {}
  ) {
    if (!client) throw new Error("Socket is required");
    const msg = {
      conversation: text,
      messageContextInfo: {
        messageSecret: crypto.randomBytes(32),
        supportPayload: JSON.stringify({
          version,
          is_ai_message: isAiMessage,
          should_show_system_message: shouldShowSystemMessage,
          ticket_id: ticketId
        })
      }
    };
    return client.relayMessage(jid, msg, {
      additionalNodes: [
        {
          tag: "bot",
          attrs: {
            biz_bot: "1"
          }
        },
        {
          tag: "biz",
          attrs: {}
        }
      ]
    });
  }
  async sendPairedMedia(client, jid, { image, video } = {}) {
    if (!client) throw new Error("Socket is required");
    if (!image || !video)
      throw new TypeError('sendPairedMedia() requires both "image" and "video"');
    const imagePrepared = await wa.prepMedia(
      {
        image:
          typeof image === "string"
            ? {
                url: image
              }
            : image
      },
      {
        upload: client.waUploadToServer
      }
    );
    const videoPrepared = await wa.prepMedia(
      {
        video:
          typeof video === "string"
            ? {
                url: video
              }
            : video
      },
      {
        upload: client.waUploadToServer
      }
    );
    const imageMsg = wa.buildMsg(
      jid,
      {
        imageMessage: {
          ...imagePrepared.imageMessage,
          contextInfo: {
            pairedMediaType: 5,
            statusSourceType: 0
          }
        }
      },
      {}
    );
    await client.relayMessage(jid, imageMsg.message, {
      messageId: imageMsg.key.id
    });
    await client.relayMessage(
      jid,
      {
        videoMessage: {
          ...videoPrepared.videoMessage,
          contextInfo: {
            pairedMediaType: 6,
            statusSourceType: 0
          }
        },
        messageContextInfo: {
          messageAssociation: {
            associationType: 12,
            parentMessageKey: imageMsg.key
          }
        }
      },
      {}
    );
    return imageMsg.key;
  }
  tokenizer(code, lang = "javascript") {
    const keywordsMap = {
      javascript: new Set([
        "break",
        "case",
        "catch",
        "continue",
        "debugger",
        "delete",
        "do",
        "else",
        "finally",
        "for",
        "function",
        "if",
        "in",
        "instanceof",
        "new",
        "return",
        "switch",
        "this",
        "throw",
        "try",
        "typeof",
        "var",
        "void",
        "while",
        "with",
        "true",
        "false",
        "null",
        "undefined",
        "class",
        "const",
        "let",
        "super",
        "extends",
        "export",
        "import",
        "yield",
        "static",
        "constructor",
        "async",
        "await",
        "get",
        "set"
      ]),
      typescript: new Set([
        "abstract",
        "any",
        "as",
        "asserts",
        "bigint",
        "boolean",
        "declare",
        "enum",
        "implements",
        "infer",
        "interface",
        "is",
        "keyof",
        "module",
        "namespace",
        "never",
        "readonly",
        "require",
        "number",
        "object",
        "override",
        "private",
        "protected",
        "public",
        "satisfies",
        "string",
        "symbol",
        "type",
        "unknown",
        "using",
        "from",
        "break",
        "case",
        "catch",
        "continue",
        "do",
        "else",
        "finally",
        "for",
        "function",
        "if",
        "new",
        "return",
        "switch",
        "this",
        "throw",
        "try",
        "var",
        "void",
        "while",
        "class",
        "const",
        "let",
        "extends",
        "import",
        "export",
        "async",
        "await"
      ]),
      python: new Set([
        "False",
        "None",
        "True",
        "and",
        "as",
        "assert",
        "async",
        "await",
        "break",
        "class",
        "continue",
        "def",
        "del",
        "elif",
        "else",
        "except",
        "finally",
        "for",
        "from",
        "global",
        "if",
        "import",
        "in",
        "is",
        "lambda",
        "nonlocal",
        "not",
        "or",
        "pass",
        "raise",
        "return",
        "try",
        "while",
        "with",
        "yield"
      ]),
      java: new Set([
        "abstract",
        "assert",
        "boolean",
        "break",
        "byte",
        "case",
        "catch",
        "char",
        "class",
        "const",
        "continue",
        "default",
        "do",
        "double",
        "else",
        "enum",
        "extends",
        "final",
        "finally",
        "float",
        "for",
        "goto",
        "if",
        "implements",
        "import",
        "instanceof",
        "int",
        "interface",
        "long",
        "native",
        "new",
        "package",
        "private",
        "protected",
        "public",
        "return",
        "short",
        "static",
        "strictfp",
        "super",
        "switch",
        "synchronized",
        "this",
        "throw",
        "throws",
        "transient",
        "try",
        "void",
        "volatile",
        "while"
      ]),
      golang: new Set([
        "break",
        "case",
        "chan",
        "const",
        "continue",
        "default",
        "defer",
        "else",
        "fallthrough",
        "for",
        "func",
        "go",
        "goto",
        "if",
        "import",
        "interface",
        "map",
        "package",
        "range",
        "return",
        "select",
        "struct",
        "switch",
        "type",
        "var"
      ]),
      c: new Set([
        "auto",
        "break",
        "case",
        "char",
        "const",
        "continue",
        "default",
        "do",
        "double",
        "else",
        "enum",
        "extern",
        "float",
        "for",
        "goto",
        "if",
        "int",
        "long",
        "register",
        "return",
        "short",
        "signed",
        "sizeof",
        "static",
        "struct",
        "switch",
        "typedef",
        "union",
        "unsigned",
        "void",
        "volatile",
        "while"
      ]),
      cpp: new Set([
        "alignas",
        "alignof",
        "and",
        "auto",
        "bool",
        "break",
        "case",
        "catch",
        "class",
        "const",
        "constexpr",
        "continue",
        "delete",
        "do",
        "double",
        "else",
        "enum",
        "explicit",
        "export",
        "extern",
        "false",
        "float",
        "for",
        "friend",
        "if",
        "inline",
        "int",
        "long",
        "mutable",
        "namespace",
        "new",
        "noexcept",
        "nullptr",
        "operator",
        "private",
        "protected",
        "public",
        "return",
        "short",
        "signed",
        "sizeof",
        "static",
        "struct",
        "switch",
        "template",
        "this",
        "throw",
        "true",
        "try",
        "typedef",
        "typename",
        "union",
        "unsigned",
        "using",
        "virtual",
        "void",
        "while"
      ]),
      php: new Set([
        "abstract",
        "and",
        "array",
        "as",
        "break",
        "callable",
        "case",
        "catch",
        "class",
        "clone",
        "const",
        "continue",
        "declare",
        "default",
        "do",
        "echo",
        "else",
        "elseif",
        "empty",
        "enddeclare",
        "endfor",
        "endforeach",
        "endif",
        "endswitch",
        "endwhile",
        "extends",
        "final",
        "finally",
        "fn",
        "for",
        "foreach",
        "function",
        "global",
        "goto",
        "if",
        "implements",
        "include",
        "include_once",
        "instanceof",
        "interface",
        "match",
        "namespace",
        "new",
        "null",
        "or",
        "private",
        "protected",
        "public",
        "require",
        "require_once",
        "return",
        "static",
        "switch",
        "throw",
        "trait",
        "try",
        "use",
        "var",
        "while",
        "yield"
      ]),
      rust: new Set([
        "as",
        "break",
        "const",
        "continue",
        "crate",
        "else",
        "enum",
        "extern",
        "false",
        "fn",
        "for",
        "if",
        "impl",
        "in",
        "let",
        "loop",
        "match",
        "mod",
        "move",
        "mut",
        "pub",
        "ref",
        "return",
        "self",
        "Self",
        "static",
        "struct",
        "super",
        "trait",
        "true",
        "type",
        "unsafe",
        "use",
        "where",
        "while"
      ]),
      html: new Set([
        "html",
        "head",
        "body",
        "div",
        "span",
        "p",
        "a",
        "img",
        "video",
        "audio",
        "script",
        "style",
        "link",
        "meta",
        "form",
        "input",
        "button",
        "table",
        "tr",
        "td",
        "th",
        "ul",
        "ol",
        "li",
        "section",
        "article",
        "header",
        "footer",
        "nav",
        "main"
      ]),
      bash: new Set([
        "if",
        "then",
        "else",
        "elif",
        "fi",
        "for",
        "while",
        "do",
        "done",
        "case",
        "esac",
        "function",
        "in",
        "select",
        "until",
        "break",
        "continue",
        "return",
        "export",
        "readonly",
        "local",
        "declare"
      ]),
      markdown: new Set(["#", "##", "###", "####", "#####", "######"])
    };
    if (!lang || lang === "txt" || lang === "text" || lang === "plaintext") {
      return {
        codeBlock: [
          {
            codeContent: code,
            highlightType: 0
          }
        ],
        unified_codeBlock: [
          {
            content: code,
            type: "DEFAULT"
          }
        ]
      };
    }
    const TYPE_MAP = {
      0: "DEFAULT",
      1: "KEYWORD",
      2: "METHOD",
      3: "STR",
      4: "NUMBER",
      5: "COMMENT"
    };
    const keywords = keywordsMap[lang.toLowerCase()] || new Set();
    const tokens = [];
    let i = 0;
    function push(content, type) {
      if (!content) return;
      const last = tokens.at(-1);
      if (last && last.highlightType === type) {
        last.codeContent += content;
      } else {
        tokens.push({
          codeContent: content,
          highlightType: type
        });
      }
    }
    function isIdentifier(char) {
      switch (lang.toLowerCase()) {
        case "css":
          return /[a-zA-Z0-9_$-]/.test(char);
        case "html":
          return /[a-zA-Z0-9_$:-]/.test(char);
        default:
          return /[a-zA-Z0-9_$]/.test(char);
      }
    }
    while (i < code.length) {
      const c = code[i];
      if (/\s/.test(c)) {
        const s = i;
        while (i < code.length && /\s/.test(code[i])) {
          i++;
        }
        push(code.slice(s, i), 0);
        continue;
      }
      if ((c === "/" && code[i + 1] === "/") || (c === "#" && ["python", "bash"].includes(lang))) {
        const s = i;
        while (i < code.length && code[i] !== "\n") {
          i++;
        }
        push(code.slice(s, i), 5);
        continue;
      }
      if (c === '"' || c === "'" || c === "`") {
        const s = i;
        const q = c;
        i++;
        while (i < code.length) {
          if (code[i] === "\\" && i + 1 < code.length) {
            i += 2;
          } else if (code[i] === q) {
            i++;
            break;
          } else {
            i++;
          }
        }
        push(code.slice(s, i), 3);
        continue;
      }
      if (/[0-9]/.test(c)) {
        const s = i;
        while (i < code.length && /[0-9._]/.test(code[i])) {
          i++;
        }
        push(code.slice(s, i), 4);
        continue;
      }
      if (/[a-zA-Z_$]/.test(c)) {
        const s = i;
        while (i < code.length && isIdentifier(code[i])) {
          i++;
        }
        const word = code.slice(s, i);
        let type = 0;
        if (keywords.has(word)) {
          type = 1;
        } else if (lang === "css") {
          let j = i;
          while (j < code.length && /\s/.test(code[j])) {
            j++;
          }
          if (code[j] === ":") {
            type = 1;
          }
        } else if (lang === "html") {
          let p = s - 1;
          while (p >= 0 && /\s/.test(code[p])) {
            p--;
          }
          if (code[p] === "<" || (code[p] === "/" && code[p - 1] === "<")) {
            type = 1;
          }
        }
        if (type === 0) {
          let j = i;
          while (j < code.length && /\s/.test(code[j])) {
            j++;
          }
          if (code[j] === "(") {
            type = 2;
          }
        }
        push(word, type);
        continue;
      }
      push(c, 0);
      i++;
    }
    return {
      codeBlock: tokens,
      unified_codeBlock: tokens.map(t => ({
        content: t.codeContent,
        type: TYPE_MAP[t.highlightType]
      }))
    };
  }
  toTableMetadata(arr, { hyperlink = true, citation = true, latex = true } = {}) {
    if (
      !Array.isArray(arr) ||
      !arr.every(row => Array.isArray(row) && row.every(cell => typeof cell === "string"))
    ) {
      throw new TypeError("Table must be a nested array of strings");
    }
    const [header, ...rows] = arr;
    const maxLen = Math.max(header.length, ...rows.map(r => r.length));
    function normalize(r) {
      return [...r, ...Array(maxLen - r.length).fill("")];
    }
    const unified_rows = [
      {
        is_header: true,
        cells: normalize(header)
      },
      ...rows.map(r => ({
        is_header: false,
        cells: normalize(r)
      }))
    ].map(row => {
      const markdown_cells = row.cells.map(cell => {
        const extracted = extractIE(cell, {
          hyperlink,
          citation,
          latex
        });
        return {
          text: extracted.text,
          ...(extracted.inline_entities.length
            ? {
                inline_entities: extracted.inline_entities
              }
            : {})
        };
      });
      return {
        ...row,
        ...(markdown_cells.some(c => c.inline_entities?.length)
          ? {
              markdown_cells
            }
          : {})
      };
    });
    const rowsMeta = unified_rows.map(r => ({
      items: r.cells,
      ...(r.is_header
        ? {
            isHeading: true
          }
        : {})
    }));
    return {
      title: "",
      rows: rowsMeta,
      unified_rows
    };
  }
}
const richKit = new RichLayout();
class AIRich extends BaseBuilder {
  constructor(client) {
    if (!client) {
      throw new Error("Socket is required");
    }
    super();
    this._client = client;
    this._contextInfo = {};
    this._submessages = [];
    this._sections = [];
    this._richResponseSources = [];
    this._pendingUploads = [];
    this._attachments = []; // media (video) dikirim sebagai pesan biasa setelah bubble rich
    this._ids = new Map(); // id → section (API ID/edit gaya AIRich 4.7)
    this._responseId = crypto.randomUUID();
    this._botResponseId = crypto.randomUUID();
    this._lastMessageKey = null;
    this._needsUnified = false; // widget dll. hanya tampil di unifiedResponse
    this._needsBloks = false; // widget bloks: satu-satunya yang tetap memakai jalur lama (botMetadata + edit)
    this._dynamic = true; // id respons baru tiap build()
  }
  // ───────── API ID / edit / muat ulang (porting AIRich 4.7) ─────────
  setResponseId(id) {
    if (typeof id !== "string") throw new TypeError("ID must be a string");
    this._responseId = id;
    this._dynamic = false;
    return this;
  }
  refreshResponseId() {
    this._responseId = crypto.randomUUID();
    return this;
  }
  setBotResponseId(id) {
    if (typeof id !== "string") throw new TypeError("ID must be a string");
    this._botResponseId = id;
    this._dynamic = false;
    return this;
  }
  refreshBotResponseId() {
    this._botResponseId = crypto.randomUUID();
    return this;
  }
  createAlert(type) {
    return { messageType: 2, messageText: `[ UNSUPPORTED_TYPE - ${type}]` };
  }
  hasId(id) {
    return typeof id === "string" && this._ids.has(id);
  }
  getIds() {
    return [...this._ids.keys()];
  }
  _target(target) {
    const [id, offset = 0] = Array.isArray(target) ? target : [target, 0];
    if (typeof id !== "string" || !id) throw new TypeError("Target harus id atau [id, offset]");
    if (!Number.isInteger(offset)) throw new TypeError("Offset harus bilangan bulat");
    const sec = this._ids.get(id);
    if (!sec)
      throw new Error(`Item "${id}" tidak ditemukan (ada: ${this.getIds().join(", ") || "-"})`);
    const base = this._sections.indexOf(sec);
    if (base < 0) throw new Error(`Item "${id}" sudah tidak ada di daftar section`);
    const index = base + offset;
    if (index < 0 || index >= this._sections.length)
      throw new RangeError(`Target "${id}" offset ${offset} di luar jangkauan`);
    return { id, offset, index };
  }
  /** Beri id pada section ke-`index` agar bisa dirujuk replace / insertAt / delete / peek. */
  assignId(index, id) {
    if (!Number.isInteger(index) || index < 0 || index >= this._sections.length)
      throw new RangeError(`Index ${index} di luar jangkauan (0-${this._sections.length - 1})`);
    if (typeof id !== "string" || !id) throw new TypeError("Id harus string");
    if (this._ids.has(id)) throw new Error(`Id "${id}" sudah dipakai`);
    for (const [k, v] of this._ids) if (v === this._sections[index]) this._ids.delete(k);
    this._ids.set(id, this._sections[index]);
    return this;
  }
  peek(id) {
    const section = this._ids.get(id);
    if (!section) return null;
    const i = this._sections.indexOf(section);
    const aligned = this._submessages.length === this._sections.length;
    return { id, index: i, section, submessage: aligned ? this._submessages[i] : null };
  }
  delete(target) {
    const { id, index } = this._target(target);
    const aligned = this._submessages.length === this._sections.length;
    this._sections.splice(index, 1);
    if (aligned) this._submessages.splice(index, 1);
    for (const [k, v] of this._ids) if (!this._sections.includes(v)) this._ids.delete(k);
    void id;
    return this;
  }
  get sections() {
    return this._sections;
  }
  get items() {
    return this._sections.flatMap(sec => {
      const vm = sec?.view_model;
      return Array.isArray(vm?.primitives) ? vm.primitives : vm?.primitive ? [vm.primitive] : [];
    });
  }
  /** Dipakai wrapper add*: pindahkan hasil tambah (ekor array) ke posisi replace/insertAt dan daftarkan id. */
  _place(before, { id, replace, insertAt } = {}) {
    const newS = this._sections.splice(before.s);
    const newM = this._submessages.splice(before.m);
    const aligned = before.s === before.m; // sebelum menambah, section & submessage sejajar
    const put = (index, remove) => {
      this._sections.splice(index, remove, ...newS);
      if (aligned) this._submessages.splice(index, remove, ...newM);
      else this._submessages.push(...newM);
    };
    if (replace !== undefined && replace !== null && replace !== "") {
      const t = this._target(replace);
      const old = this._sections[t.index];
      const oldId = [...this._ids].find(([, v]) => v === old)?.[0];
      this._ids.delete(oldId);
      put(t.index, 1);
      if (!id && oldId && newS[0]) this._ids.set(oldId, newS[0]);
    } else if (insertAt !== undefined && insertAt !== null && insertAt !== "") {
      const t = this._target(insertAt);
      put(t.offset < 0 ? t.index : t.index + 1, 0);
    } else {
      this._sections.push(...newS);
      this._submessages.push(...newM);
    }
    if (id) {
      if (typeof id !== "string") throw new TypeError("Id harus string");
      if (this._ids.has(id) && this._ids.get(id) !== newS[0])
        throw new Error(`Id "${id}" sudah dipakai`);
      if (newS[0]) this._ids.set(id, newS[0]);
    }
    return this;
  }
  /** Muat pesan rich yang sudah ada (hasil build/relay) supaya bisa diubah lalu di-edit. */
  loadFrom(msg) {
    if (!msg) throw new Error("AI Rich message needed");
    const message = msg.message ?? msg;
    const rich =
      message?.botForwardedMessage?.message?.richResponseMessage ??
      message?.botForwardedMessage?.richResponseMessage ??
      message?.richResponseMessage;
    if (!rich) throw new Error("richResponseMessage not found");
    this._title = message?.messageContextInfo?.botMetadata?.messageDisclaimerText ?? "";
    this._contextInfo = structuredClone(rich.contextInfo ?? {});
    this._submessages = Array.isArray(rich.submessages) ? structuredClone(rich.submessages) : [];
    this._sections = [];
    try {
      const data = rich.unifiedResponse?.data;
      if (data) {
        const json = JSON.parse(Buffer.from(data, "base64").toString("utf8"));
        if (Array.isArray(json?.sections)) this._sections = structuredClone(json.sections);
        if (json?.response_id) this._responseId = json.response_id;
      }
    } catch {}
    const botId = message?.messageContextInfo?.botMetadata?.botResponseId;
    if (botId) this._botResponseId = botId;
    this._dynamic = false;
    this._ids = new Map();
    this._extraPayload = {};
    for (const [k, v] of Object.entries(message))
      if (!["messageContextInfo", "botForwardedMessage", "richResponseMessage"].includes(k))
        this._extraPayload[k] = structuredClone(v);
    return this;
  }
  addFOAText(text) {
    if (typeof text !== "string") throw new TypeError("Text must be a string");
    this._submessages.push({ messageType: 2, messageText: text });
    this._sections.push(richKit.newLayout("Single", { text, __typename: "FOATextPrimitive" }));
    return this;
  }
  addMetadata(text) {
    if (typeof text !== "string") throw new TypeError("Text must be a string");
    this._submessages.push({ messageType: 2, messageText: text });
    this._sections.push(
      richKit.newLayout("Single", { text, __typename: "GenAIMetadataTextPrimitive" })
    );
    return this;
  }
  /** Widget (GenAI3PExtWidget): data = objek atau array objek { title, header, sections, actions:[{label,id,state,kind,toast}], body }. */
  addWidget(data, { layout, ...options } = {}) {
    const ok = d => d && typeof d === "object" && !Array.isArray(d);
    if (!(ok(data) || (Array.isArray(data) && data.length && data.every(ok))))
      throw new TypeError("Widget must be an object or an array of objects");
    const isArray = Array.isArray(data);
    const widgets = (isArray ? data : [data]).map(item => ({
      __typename: "GenAI3PExtWidgetPrimitive",
      header: {
        __typename: "GenAI3PExtWidgetStandardHeader",
        title: item.title ?? "",
        ...(item.header ?? {})
      },
      body: {
        __typename: "GenAI3PExtCalendarEventList",
        sections: item.sections ?? [],
        ctas: (item.actions ?? []).map(a => ({
          __typename: "GenAI3PExtWidgetCTA",
          label: a.label ?? "",
          state: a.state ?? "PENDING",
          kind: a.kind ?? "OTHER",
          tool_call_id: String(a.tool_call_id ?? a.id ?? ""),
          ...(a.toast && {
            toast: { __typename: "GenAI3PExtWidgetToast", label: a.toast.label ?? a.label ?? "" }
          })
        })),
        ...(item.body ?? {})
      }
    }));
    this._needsUnified = true;
    this._needsBloks = true;
    this._submessages.push(this.createAlert("GenAI3PExtWidgetStandardHeader"));
    this._sections.push(
      richKit.newLayout(
        layout ?? (isArray ? "HScroll" : "Single"),
        isArray ? widgets : widgets[0],
        options
      )
    );
    return this;
  }
  /** Bangun pesan EDIT (botForwardedMessage → protocolMessage MESSAGE_EDIT) untuk pesan rich berid `targetId`. */
  async buildEdit(targetJid, targetId, { msg, messageId, ...options } = {}) {
    const built = msg ?? (await this.build(options));
    return wa.buildMsg(targetJid, editEnvelope(targetJid, targetId, built), {
      userJid: this._client.user?.id,
      messageId: messageId || newMsgId(this._client, targetJid)
    });
  }
  /** Edit pesan rich terkirim; jid/id default ke pesan terakhir yang dikirim instans ini. */
  async sendEdit(jid, id, { msg, messageId, additionalNodes, ...options } = {}) {
    jid = jid ?? this._lastMessageKey?.remoteJid;
    id = id ?? this._lastMessageKey?.id;
    if (!jid) throw new Error("JID is required");
    if (!id) throw new Error("Message id is required");
    const e = await this.buildEdit(jid, id, { msg, messageId, ...options });
    await this._client.relayMessage(jid, e.message, { messageId: e.key.id, additionalNodes });
    return e;
  }
  addSubmessage(submessage) {
    const items = Array.isArray(submessage) ? submessage : [submessage];
    for (const item of items) {
      if (typeof item !== "object" || item === null || Array.isArray(item)) {
        throw new TypeError("Submessage must be a plain object or array of plain objects");
      }
      this._submessages.push(item);
    }
    return this;
  }
  /** Primitive dari rich-sections.js. fallback = teks untuk klien yang tidak merender primitive. */
  addPrimitive(section, fallback) {
    this.addSection(section);
    this._submessages.push({ messageType: 2, messageText: String(fallback || "•") });
    this._extraUnified = true; // tetap jalur .ping/.sc, hanya ditambah unifiedResponse
    return this;
  }
  addSection(section) {
    const items = Array.isArray(section) ? section : [section];
    for (const item of items) {
      if (typeof item !== "object" || item === null || Array.isArray(item)) {
        throw new TypeError("Section must be a plain object or array of plain objects");
      }
      this._sections.push(item);
    }
    return this;
  }
  addText(text, { hyperlink = true, citation = true, latex = true } = {}) {
    if (typeof text != "string") {
      throw new TypeError("Text must be a string");
    }
    const extractedIE = extractIE(text, {
      hyperlink,
      citation,
      latex
    });
    this._submessages.push({
      messageType: 2,
      messageText: readable(text)
    });
    if (this._sections.length > 0) {
      const last = this._sections.at(-1);
      const lastType = last?.view_model?.primitive?.__typename;
      const lastText = last?.view_model?.primitive?.text;
      if (lastType && lastType !== "GenAIMarkdownTextUXPrimitive" && lastText !== " ") {
        this._sections.push(
          richKit.newLayout("Single", {
            text: " ",
            __typename: "GenAIMarkdownTextUXPrimitive"
          })
        );
      }
    }
    this._sections.push(
      richKit.newLayout("Single", {
        text: extractedIE.text,
        ...(extractedIE.inline_entities.length && {
          inline_entities: extractedIE.inline_entities
        }),
        __typename: "GenAIMarkdownTextUXPrimitive"
      })
    );
    return this;
  }
  addCode(language, code) {
    if (typeof language !== "string" || typeof code !== "string") {
      throw new TypeError("Language and code must be a string");
    }
    const cleanCode = code.replaceAll(/^[\r\n]+|[\r\n]+$/g, "");
    const meta = richKit.tokenizer(cleanCode, language);
    this._submessages.push({
      messageType: 5,
      codeMetadata: {
        codeLanguage: language,
        codeBlocks: meta.codeBlock
      }
    });
    this._sections.push(
      richKit.newLayout("Single", {
        language,
        code_blocks: meta.unified_codeBlock,
        __typename: "GenAICodeUXPrimitive"
      })
    );
    return this;
  }
  addTable(table, { hyperlink = true, citation = true, latex = true } = {}) {
    if (!Array.isArray(table)) {
      throw new TypeError("Table must be an array");
    }
    const meta = richKit.toTableMetadata(table, {
      hyperlink,
      citation,
      latex
    });
    this._submessages.push({
      messageType: 4,
      tableMetadata: {
        title: meta.title,
        rows: meta.rows.map(r => ({ ...r, items: r.items.map(readable) }))
      }
    });
    this._sections.push(
      richKit.newLayout("Single", {
        rows: meta.unified_rows,
        __typename: "GenATableUXPrimitive"
      })
    );
    return this;
  }
  addSource(sources = []) {
    if (!(
      Array.isArray(sources) &&
      (sources.every(item => typeof item === "string") ||
        sources.every(item => Array.isArray(item) && item.every(v => typeof v === "string")))
    )) {
      throw new TypeError("Sources must be a string array or an array of string arrays");
    }
    if (sources.every(item => typeof item === "string")) {
      sources = [sources];
    }
    this._submessages.push({
      messageType: 2,
      messageText: sources
        .map(([, url, text]) => `🔗 ${text ? `${text}: ` : ""}${url ?? ""}`.trim())
        .join("\n")
    });
    const source = sources.map(([icon, url, text]) => ({
      source_type: "THIRD_PARTY",
      source_display_name: text ?? "",
      source_subtitle: "AI",
      source_url: url ?? "",
      favicon: {
        url: Toolkit.resolveMedia(this._client, icon ?? "", "image"),
        mime_type: "image/jpeg",
        width: 16,
        height: 16
      }
    }));
    this._sections.push(
      richKit.newLayout("Single", {
        sources: source,
        __typename: "GenAISearchResultPrimitive"
      })
    );
    return this;
  }
  addReels(reelsItems = []) {
    if (!(
      (reelsItems && typeof reelsItems === "object" && !Array.isArray(reelsItems)) ||
      (Array.isArray(reelsItems) &&
        reelsItems.every(item => item && typeof item === "object" && !Array.isArray(item)))
    )) {
      throw new TypeError("Reels items must be an object or an array of objects");
    }
    if (!Array.isArray(reelsItems)) {
      reelsItems = [reelsItems];
    }
    const reels = reelsItems.map(item => ({
      ...item,
      _avatar: Toolkit.resolveMedia(
        this._client,
        item.profileIconUrl ?? item.profile_url ?? item.profile ?? "",
        "image"
      ),
      _thumbnail: Toolkit.resolveMedia(
        this._client,
        item.thumbnailUrl ?? item.thumbnail ?? "",
        "image"
      )
    }));
    this._submessages.push({
      messageType: 9,
      contentItemsMetadata: {
        contentType: 1,
        itemsMetadata: reels.map(item => ({
          reelItem: {
            title: item.username ?? "",
            profileIconUrl: item._avatar,
            thumbnailUrl: item._thumbnail,
            videoUrl: item.videoUrl ?? item.url ?? ""
          }
        }))
      }
    });
    reels.forEach((item, idx) => {
      this._richResponseSources.push({
        provider: "KARL",
        thumbnailCDNURL: item._thumbnail,
        sourceProviderURL: item.videoUrl ?? item.url ?? "",
        sourceQuery: "",
        faviconCDNURL: item._avatar,
        citationNumber: idx + 1,
        sourceTitle: item.username ?? ""
      });
    });
    this._sections.push(
      richKit.newLayout(
        "HScroll",
        reels.map(item => ({
          reels_url: item.videoUrl ?? item.url ?? "",
          thumbnail_url: item._thumbnail,
          creator: item.username ?? item.title ?? "",
          avatar_url: item._avatar,
          reels_title: item.reels_title ?? item.title ?? "",
          likes_count: item.likes_count ?? item.like ?? 0,
          shares_count: item.shares_count ?? item.share ?? 0,
          view_count: item.view_count ?? item.view ?? 0,
          reel_source: item.reel_source ?? item.source ?? "IG",
          is_verified: !!(item.is_verified || item.verified),
          __typename: "GenAIReelPrimitive"
        }))
      )
    );
    return this;
  }
  addImage(imageUrl, { resolveUrl = false } = {}) {
    if (!(
      typeof imageUrl === "string" ||
      Buffer.isBuffer(imageUrl) ||
      (Array.isArray(imageUrl) && imageUrl.every(v => typeof v === "string" || Buffer.isBuffer(v)))
    )) {
      throw new TypeError("imageUrl must be string | buffer | array of string/buffer");
    }
    const list = Array.isArray(imageUrl)
      ? imageUrl.map(v => {
          const url = Toolkit.resolveMedia(this._client, v, "image", {
            resolveUrl
          });
          return {
            imagePreviewUrl: url,
            imageHighResUrl: url,
            sourceUrl: url
          };
        })
      : (() => {
          const url = Toolkit.resolveMedia(this._client, imageUrl, "image", {
            resolveUrl
          });
          return [
            {
              imagePreviewUrl: url,
              imageHighResUrl: url,
              sourceUrl: url
            }
          ];
        })();
    this._submessages.push({
      messageType: 1,
      gridImageMetadata: {
        gridImageUrl: {
          imagePreviewUrl: list[0]?.imagePreviewUrl
        },
        imageUrls: list
      }
    });
    list.forEach(({ imagePreviewUrl }) => {
      this._sections.push(
        richKit.newLayout("Single", {
          media: {
            url: imagePreviewUrl,
            mime_type: "image/png"
          },
          imagine_type: "IMAGE",
          status: {
            status: "READY"
          },
          __typename: "GenAIImaginePrimitive"
        })
      );
    });
    return this;
  }
  addVideo(videoUrl, { autoFill = false } = {}) {
    function isObjectVideo(v) {
      return v && typeof v === "object" && v.url;
    }
    const isValidPrimitive =
      typeof videoUrl === "string" ||
      Buffer.isBuffer(videoUrl) ||
      isObjectVideo(videoUrl) ||
      (Array.isArray(videoUrl) &&
        videoUrl.every(v => typeof v === "string" || Buffer.isBuffer(v) || isObjectVideo(v)));
    if (!isValidPrimitive) {
      throw new TypeError("videoUrl must be string | buffer | object | array");
    }
    const items = Array.isArray(videoUrl) ? videoUrl : [videoUrl];
    items.forEach(item => {
      const isObject = isObjectVideo(item);
      this._attachments.push({
        kind: "video",
        src: Buffer.isBuffer(item) ? item : isObject ? item.url : { url: item }
      });
      const url = isObject
        ? Toolkit.resolveMedia(this._client, item.url ?? "", "video")
        : Toolkit.resolveMedia(this._client, item, "video");
      const bufferPromise = autoFill
        ? Promise.resolve(url).then(u => Toolkit.fetchBuffer(u))
        : null;
      const file_length =
        isObject && item.file_length != null
          ? item.file_length
          : autoFill
            ? bufferPromise.then(b => b?.length ?? 0)
            : 0;
      const duration =
        isObject && item.duration != null
          ? item.duration
          : autoFill
            ? bufferPromise.then(b =>
                Toolkit.getMp4Duration(b, {
                  silent: true
                })
              )
            : 0;
      const thumbnail =
        isObject && item.thumbnail
          ? Toolkit.resolveMedia(this._client, item.thumbnail, "image", {
              result: "base64",
              resize: true,
              width: 300,
              height: 300
            })
          : autoFill
            ? bufferPromise
              ? bufferPromise.then(b =>
                  Toolkit.getMp4Preview(b, {
                    time: 0,
                    result: "base64"
                  })
                )
              : null
            : null;
      this._sections.push(
        richKit.newLayout("Single", {
          media: {
            url,
            mime_type: isObject ? (item.mime_type ?? "video/mp4") : "video/mp4",
            file_length,
            duration
          },
          imagine_type: "ANIMATE",
          status: {
            status: "READY"
          },
          thumbnail: {
            raw_media: thumbnail
          },
          __typename: "GenAIImaginePrimitive"
        })
      );
    });
    return this;
  }
  addProduct(data = {}) {
    if (!(
      (data && typeof data === "object" && !Array.isArray(data)) ||
      (Array.isArray(data) &&
        data.every(item => item && typeof item === "object" && !Array.isArray(item)))
    )) {
      throw new TypeError("Product items must be an object or an array of objects");
    }
    const items = Array.isArray(data) ? data : [data];
    this._submessages.push({
      messageType: 2,
      messageText: items
        .map(it =>
          [
            `🛍️ **${it.title ?? ""}**${it.brand ? ` — ${it.brand}` : ""}`,
            it.sale_price ? `${it.sale_price} (normal ${it.price ?? "-"})` : it.price,
            it.product_url ?? it.url
          ]
            .filter(Boolean)
            .join("\n")
        )
        .join("\n\n")
    });
    const product = items.map(item => ({
      title: item.title,
      brand: item.brand,
      price: item.price,
      sale_price: item.sale_price,
      product_url: item.product_url ?? item.url,
      image: {
        url: Toolkit.resolveMedia(this._client, item.image_url ?? item.image, "image")
      },
      additional_images: [
        {
          url: Toolkit.resolveMedia(this._client, item.icon_url ?? item.icon, "image")
        }
      ],
      __typename: "GenAIProductItemCardPrimitive"
    }));
    if (this._sections.length > 0) {
      this._sections.push(
        richKit.newLayout("Single", {
          text: " ",
          __typename: "GenAIMarkdownTextUXPrimitive"
        })
      );
    }
    this._sections.push(
      richKit.newLayout(
        Array.isArray(data) ? "HScroll" : "Single",
        Array.isArray(data) ? product : product[0]
      )
    );
    return this;
  }
  addPost(data = {}) {
    if (!(
      (data && typeof data === "object" && !Array.isArray(data)) ||
      (Array.isArray(data) &&
        data.every(item => item && typeof item === "object" && !Array.isArray(item)))
    )) {
      throw new TypeError("Post items must be an object or an array of objects");
    }
    const posts = Array.isArray(data) ? data : [data];
    this._submessages.push({
      messageType: 2,
      messageText: posts
        .map(p =>
          [
            `**${p.title ?? ""}**${p.username ? ` (${p.username})` : ""}`,
            p.subtitle,
            p.post_caption ?? p.caption,
            p.post_url ?? p.url
          ]
            .filter(Boolean)
            .join("\n")
        )
        .join("\n\n")
    });
    const primitives = posts.map(p => ({
      title: p.title ?? "",
      subtitle: p.subtitle ?? "",
      username: p.username ?? "",
      profile_picture_url: Toolkit.resolveMedia(
        this._client,
        p.profile_picture_url ?? p.profile_url ?? p.profile ?? "",
        "image"
      ),
      is_verified: !!(p.is_verified || p.verified),
      thumbnail_url: Toolkit.resolveMedia(
        this._client,
        p.thumbnail_url ?? p.thumbnail ?? "",
        "image"
      ),
      post_caption: p.post_caption ?? p.caption ?? "",
      likes_count: p.likes_count ?? p.like ?? 0,
      comments_count: p.comments_count ?? p.comment ?? 0,
      shares_count: p.shares_count ?? p.share ?? 0,
      post_url: p.post_url ?? p.url ?? "",
      post_deeplink: p.post_deeplink ?? p.deeplink ?? "",
      source_app: p.source_app || p.source || "INSTAGRAM",
      footer_label: p.footer_label ?? p.footer ?? "",
      footer_icon: Toolkit.resolveMedia(this._client, p.footer_icon ?? p.icon ?? "", "image"),
      is_carousel: posts.length > 1,
      orientation: p.orientation ?? "LANDSCAPE",
      post_type: p.post_type ?? "VIDEO",
      __typename: "GenAIPostPrimitive"
    }));
    this._sections.push(richKit.newLayout("HScroll", primitives));
    return this;
  }
  /** Markdown ringan: judul "# ", butir "- "/"* ", tebal **x**, miring _x_, kode `x`. */
  /** Daftar tautan: [{ text, url }]. */
  addLinks(links = []) {
    if (!Array.isArray(links)) throw new TypeError("links must be an array");
    return this.addMarkdown(links.map(l => `- [${l.text || l.title || l.url}](${l.url})`).join("\n"));
  }
  /** Versi teks WhatsApp dari kartu rich (untuk perangkat tanpa renderer). */
  async buildPlain({ mode = "plain", title, footer } = {}) {
    const text = renderAIRichSectionsAsText(await awaitAll(this._sections), { title: title ?? this._title, footer: footer ?? this._footer });
    return { text, content: buildPlainAIRichContent(text, { mode, footer: footer ?? this._footer }) };
  }
  addMarkdown(markdown, { hyperlink = true, citation = true, latex = true } = {}) {
    if (typeof markdown !== "string") throw new TypeError("Markdown must be a string");
    const lines = markdown.replaceAll("\r\n", "\n").split("\n");
    let buffer = [];
    const flush = () => {
      if (!buffer.length) return;
      const block = buffer.join("\n").trim();
      buffer = [];
      if (block) this.addText(block, { hyperlink, citation, latex });
    };
    for (const raw of lines) {
      const line = raw.replaceAll(/\*\*(.+?)\*\*/g, "*$1*").replaceAll(/__(.+?)__/g, "_$1_");
      const heading = /^(#{1,6})\s+(.*)$/.exec(line);
      if (heading) {
        flush();
        this.addHeading(heading[2].trim());
        continue;
      }
      const bullet = /^\s*[-*+]\s+(.*)$/.exec(line);
      if (bullet) {
        flush();
        this.addText(`▸ ${bullet[1].trim()}`, { hyperlink, citation, latex });
        continue;
      }
      if (!line.trim()) {
        flush();
        continue;
      }
      buffer.push(line);
    }
    flush();
    return this;
  }
  /** Daftar centang: [{ text|label, done|checked }] atau string. */
  addChecklist(items, { done = "✓", todo = "▢" } = {}) {
    const list = Array.isArray(items) ? items : [items];
    for (const item of list) {
      if (item == null) continue;
      const label = typeof item === "string" ? item : String(item.text ?? item.label ?? "");
      if (!label) continue;
      const checked =
        typeof item === "string" ? false : Boolean(item.done ?? item.checked ?? false);
      this.addText(`${checked ? done : todo} ${label}`);
    }
    return this;
  }
  /** Pasangan kunci–nilai: { a: 1, b: 2 } atau [{ label, value }]. */
  addKeyValue(pairs) {
    const rows = Array.isArray(pairs)
      ? pairs.map(p => [String(p?.label ?? p?.key ?? ""), String(p?.value ?? "")])
      : Object.entries(pairs && typeof pairs === "object" ? pairs : {}).map(([k, v]) => [
          k,
          String(v)
        ]);
    for (const [label, value] of rows) if (label) this.addText(`*${label}* : ${value}`);
    return this;
  }
  /** Bar progres: addProgressBar("Unduh", 3, 10). */
  addProgressBar(label, value, max = 100, { size = 10, filled = "▰", empty = "▱" } = {}) {
    const total = Number(max) || 0;
    const done = Math.max(0, Math.min(Number(value) || 0, total || Number(value) || 0));
    const ratio = total > 0 ? done / total : 0;
    const full = Math.round(ratio * size);
    const bar = filled.repeat(full) + empty.repeat(Math.max(0, size - full));
    return this.addText(`${label ? `*${label}*\n` : ""}${bar} ${Math.round(ratio * 100)}%`);
  }
  /** Kartu profil ringkas: { name, description|bio, image, links[] }. */
  addProfileCard(data = {}) {
    const name = String(data.name ?? data.title ?? "").trim();
    if (!name) throw new TypeError("addProfileCard needs a name");
    if (data.image) this.addImage(data.image);
    this.addHeading(name);
    const bio = data.description ?? data.bio ?? data.subtitle;
    if (bio) this.addText(String(bio));
    if (Array.isArray(data.links) && data.links.length) this.addFooterAction(data.links);
    return this;
  }
  /** Primitif mentah: addRawPrimitive("FOATextPrimitive", { text: "x" }). */
  addRawPrimitive(typename, props = {}, options = {}) {
    if (typeof typename !== "string" || !typename)
      throw new TypeError("addRawPrimitive(typename, props) requires a non-empty typename");
    return this.addPrimitive(
      richKit.newLayout(options.layout ?? "Single", { __typename: typename, ...props }, options),
      props.text
    );
  }
  /** ViewModel: kumpulan primitif dalam satu layout. */
  addViewModel(typename, primitives = [], options = {}) {
    if (typeof typename !== "string" || !typename)
      throw new TypeError("addViewModel(typename, primitives) requires a non-empty typename");
    return this.addPrimitive(
      richKit.newLayout(
        options.layout ?? "Single",
        { __typename: typename, primitives: Array.isArray(primitives) ? primitives : [primitives] },
        options
      ),
      "•"
    );
  }
  /** Tawaran kuota / langganan: { title, body, action }. */
  addQuotaUpsell(data = {}) {
    const title = String(data.title ?? data.label ?? "Kuota");
    this.addHeading(title);
    if (data.body ?? data.description) this.addText(String(data.body ?? data.description));
    if (data.action) this.addFooterAction(data.action);
    return this;
  }
  /** Bloks/A2UI di dalam rich: { data|uuid, type, wrapped }. */
  addBloks(bloks = {}) {
    const payload = bloks.data ?? bloks;
    if (!payload || typeof payload !== "object")
      throw new TypeError("addBloks needs an A2UI payload object");
    this._needsBloks = true;
    this._needsUnified = true;
    return this.addWidget(
      {
        title: bloks.title ?? "",
        sections: [{ __typename: "GenAI3PExtBloksSection", bloksWidget: payload }]
      },
      { layout: bloks.layout ?? "Single" }
    );
  }
  /** Entitas sosial (kanal, komunitas): { name, handle, url }. */
  addSocialEntity(data = {}) {
    const name = String(data.name ?? data.title ?? "").trim();
    if (!name) throw new TypeError("addSocialEntity needs a name");
    this.addText(
      `*${name}*${data.handle ? ` · ${data.handle}` : ""}${data.url ? `\n${data.url}` : ""}`
    );
    return this;
  }
  /** Penanda video sebaris (media dikirim terpisah). */
  addInlineVideo(data = {}) {
    this.addText(data.caption ? `▶ ${data.caption}` : "▶ Video");
    if (data.url) this._attachments.push({ video: data.url, caption: data.caption });
    return this;
  }
  /** Item konten bebas: string atau { text, image, link }. */
  addContentItems(items) {
    for (const item of Array.isArray(items) ? items : [items]) {
      if (item == null) continue;
      if (typeof item === "string") {
        this.addText(item);
        continue;
      }
      if (item.image) this.addImage(item.image);
      if (item.text ?? item.title) this.addText(String(item.text ?? item.title));
      if (item.link ?? item.url) this.addSource([String(item.link ?? item.url)]);
    }
    return this;
  }
  addTip(text) {
    this._submessages.push({
      messageType: 2,
      messageText: text
    });
    this._sections.push(
      richKit.newLayout("Single", {
        text,
        __typename: "GenAIMetadataTextPrimitive"
      })
    );
    return this;
  }
  addSuggest(suggestion, { scroll = true, layout } = {}) {
    if (!(
      typeof suggestion === "string" ||
      (Array.isArray(suggestion) && suggestion.every(v => typeof v === "string"))
    )) {
      throw new TypeError("Suggestion must be a string or array of strings");
    }
    const suggest = Array.isArray(suggestion)
      ? suggestion.map(text => ({
          prompt_text: text,
          prompt_type: "SUGGESTED_PROMPT",
          __typename: "GenAIFollowUpSuggestionPillPrimitive"
        }))
      : [
          {
            prompt_text: suggestion,
            prompt_type: "SUGGESTED_PROMPT",
            __typename: "GenAIFollowUpSuggestionPillPrimitive"
          }
        ];
    this._submessages.push({
      messageType: 2,
      messageText: `💡 ${suggest.map(x => x.prompt_text).join(" • ")}`
    });
    const type = layout ?? (suggest.length === 1 ? "Single" : scroll ? "HScroll" : "ActionRow");
    this._sections.push(
      richKit.newLayout(type, type === "Single" ? suggest[0] : suggest, {
        __typename: "GenAIUnifiedResponseSection"
      })
    );
    return this;
  }
  addHeading(text) {
    if (typeof text !== "string" || !text)
      throw new TypeError("addHeading(text) requires a non-empty string");
    this._submessages.push({
      messageType: 2,
      messageText: text
    });
    this._sections.push(
      richKit.newLayout("Single", {
        text,
        __typename: "FOATextPrimitive"
      })
    );
    return this;
  }
  addDivider() {
    this._submessages.push({
      messageType: 2,
      messageText: "---"
    });
    this._sections.push(
      richKit.newLayout("Single", {
        __typename: "GenAIDividerPrimitive"
      })
    );
    return this;
  }
  addSpacer(spacing = 1) {
    if (typeof spacing !== "number" || spacing < 0)
      throw new TypeError("addSpacer(spacing) requires a non-negative number");
    this._sections.push(
      richKit.newLayout("Single", {
        spacing,
        __typename: "GenAISpacerPrimitive"
      })
    );
    return this;
  }
  addLatex(expression) {
    if (expression && typeof expression === "object")
      expression = expression.expression ?? expression.latex ?? "";
    if (typeof expression !== "string" || !expression)
      throw new TypeError("addLatex(expression) requires a non-empty string");
    this._submessages.push({
      messageType: 8,
      latexMetadata: {
        text: expression,
        expressions: [
          {
            latexExpression: expression
          }
        ]
      }
    });
    this._sections.push(
      richKit.newLayout("Single", {
        latex_expression: expression,
        __typename: "GenAILatexUXPrimitive"
      })
    );
    return this;
  }
  addTask(data = {}) {
    if (!data?.title) throw new TypeError('addTask() requires a "title"');
    this._submessages.push({
      messageType: 2,
      messageText: `Tugas: ${data.title}`
    });
    this._sections.push(
      richKit.newLayout("Single", {
        task_id: data.task_id ?? "",
        title: data.title,
        subtitle: data.subtitle ?? "",
        status: data.status ?? "IN_PROGRESS",
        __typename: "GenAITaskPrimitive"
      })
    );
    if (data.textFallback !== false) {
      const fallbackText = data.subtitle ? `${data.title} — ${data.subtitle}` : data.title;
      this._sections.push(
        richKit.newLayout("Single", {
          text: `Tugas: ${fallbackText}`,
          __typename: "FOATextPrimitive"
        })
      );
    }
    return this;
  }
  addThinkingStatus(
    title,
    {
      icon = "THINKING",
      is_in_progress = true,
      target_secondary_screen_id,
      target_secondary_screen_tab_id,
      textFallback = true
    } = {}
  ) {
    if (typeof title !== "string" || !title)
      throw new TypeError("addThinkingStatus(title) requires a non-empty string");
    this._submessages.push({
      messageType: 2,
      messageText: title
    });
    const primitive = {
      title,
      icon,
      is_in_progress,
      meta_search_apps: [],
      __typename: "GenAIBotThinkingStatusPrimitive"
    };
    if (target_secondary_screen_id != null)
      primitive.target_secondary_screen_id = target_secondary_screen_id;
    if (target_secondary_screen_tab_id != null)
      primitive.target_secondary_screen_tab_id = target_secondary_screen_tab_id;
    this._sections.push(richKit.newLayout("Single", primitive));
    if (textFallback) {
      this._sections.push(
        richKit.newLayout("Single", {
          text: title,
          __typename: "FOATextPrimitive"
        })
      );
    }
    return this;
  }
  addProgressStatus(
    title,
    {
      icon = "SEARCH",
      is_in_progress = true,
      target_secondary_screen_id,
      target_secondary_screen_tab_id
    } = {}
  ) {
    if (typeof title !== "string" || !title)
      throw new TypeError("addProgressStatus(title) requires a non-empty string");
    this._submessages.push({
      messageType: 2,
      messageText: title
    });
    const primitive = {
      title,
      icon,
      is_in_progress,
      meta_search_apps: [],
      __typename: "GenAIBotProgressStatusPrimitive"
    };
    if (target_secondary_screen_id != null)
      primitive.target_secondary_screen_id = target_secondary_screen_id;
    if (target_secondary_screen_tab_id != null)
      primitive.target_secondary_screen_tab_id = target_secondary_screen_tab_id;
    this._sections.push(richKit.newLayout("Single", primitive));
    return this;
  }
  addGenerating({ imagine_type = "IMAGE", estimated_completion_time, textFallback = true } = {}) {
    this._submessages.push({
      messageType: 2,
      messageText: "[ Sedang diproses... ]"
    });
    this._sections.push(
      richKit.newLayout("Single", {
        media: {
          url: "",
          mime_type: imagine_type === "ANIMATE" ? "video/mp4" : "image/png"
        },
        imagine_type,
        status: {
          status: "GENERATING",
          estimated_completion_time: estimated_completion_time ?? Math.floor(Date.now() / 1e3) + 30
        },
        __typename: "GenAIImaginePrimitive"
      })
    );
    if (textFallback) {
      this._sections.push(
        richKit.newLayout("Single", {
          text: "[ Sedang diproses... ]",
          __typename: "FOATextPrimitive"
        })
      );
    }
    return this;
  }
  addFooterAction(actions) {
    const items = Array.isArray(actions) ? actions : [actions];
    this._submessages.push({
      messageType: 2,
      messageText: items.map(item => `🔗 ${item.text}: ${item.url}`).join("\n")
    });
    const primitives = items.map(item => ({
      cta_text: item.text,
      cta_type: item.type ?? "OPEN_URL",
      cta_url: item.url,
      __typename: "GenAIFooterActionPrimitive"
    }));
    this._sections.push(richKit.newLayout("HScroll", primitives));
    return this;
  }
  async build({
    forwarded = true,
    notification = false,
    includesUnifiedResponse = true,
    includesSubmessages = true,
    quoted,
    quotedParticipant,
    ...options
  } = {}) {
    const native = nativeOn(options);
    const forward = forwarded
      ? native
        ? nativeForward()
        : {
            forwardingScore: 1,
            isForwarded: true,
            forwardedAiBotMessageInfo: {
              botJid: "0@bot"
            },
            forwardOrigin: 4
          }
      : {};
    const notif = notification
      ? {
          sessionTransparencyMetadata: {
            disclaimerText: "~ Ahmad tumbuh kembang",
            hcaId: `hca_${Date.now()}`,
            sessionTransparencyType: 1
          }
        }
      : {};
    const qObj = quoted
      ? {
          stanzaId: quoted?.key?.id || quoted?.id,
          participant: quotedParticipant || quoted?.key?.participant || quoted?.key?.remoteJid,
          quotedType: 0,
          quotedMessage:
            typeof quoted === "object" && quoted !== null ? (quoted.message ?? quoted) : undefined
        }
      : {};
    const sections = this._footer
      ? [
          ...(await awaitAll(this._sections)),
          richKit.newLayout("Single", {
            text: this._footer,
            __typename: "GenAIMetadataTextPrimitive"
          })
        ]
      : [...(await awaitAll(this._sections))];
    const richResponseSources = await awaitAll(this._richResponseSources);
    if (this._dynamic) {
      this.refreshResponseId();
      this.refreshBotResponseId();
    }
    // Primitif lanjutan (HTML, grid, imagine, dll.) ikut jalur native + unifiedResponse sebagai wadah:
    // tanpa botMetadata/signature/edit susulan → tidak memicu banner "tidak bisa memverifikasi". Widget bloks tetap jalur lama.
    const needsBloks = Boolean(this._needsBloks);
    if (native && !needsBloks) {
      // NATIVE (.ping/.sc): tanpa botMetadata, signature, dan edit. HTML tetap butuh unifiedResponse sebagai wadahnya.
      const html = this._extraUnified || this._needsUnified || sectionsHaveHtml(sections);
      // gaya penuh: tema + font dari dashboard ikut ke teks rich (judul, paragraf, footer); tabel & kode dibiarkan utuh
      const sty = t => (options.noStyle === true ? t : this._sty(t));
      const subs = (await awaitAll(this._submessages)).map(m =>
        m?.messageType === 2 && typeof m.messageText === "string"
          ? { ...m, messageText: sty(m.messageText) }
          : m
      );
      const out = [];
      if (this._title) out.push({ messageType: 2, messageText: `**${sty(this._title)}**` });
      out.push(...subs);
      if (this._footer) out.push({ messageType: 2, messageText: `_${sty(this._footer)}_` });
      if (!out.length) out.push({ messageType: 2, messageText: " " });
      return {
        messageContextInfo: {
          deviceListMetadata: {},
          deviceListMetadataVersion: 2
        },
        ...this._extraPayload,
        botForwardedMessage: {
          message: {
            richResponseMessage: {
              messageType: 1,
              submessages: out,
              ...(html
                ? {
                    unifiedResponse: {
                      data: Buffer.from(
                        Toolkit.stringifyEscaped({ response_id: this._responseId, sections })
                      ).toString("base64")
                    }
                  }
                : {}),
              contextInfo: { ...forward, ...qObj, ...this._contextInfo }
            }
          }
        }
      };
    }
    return wa.signContent(
      {
        messageContextInfo: {
          deviceListMetadata: {},
          deviceListMetadataVersion: 2,
          botMetadata: {
            messageDisclaimerText: this._title,
            botResponseId: this._botResponseId,
            richResponseSourcesMetadata: {
              sources: this._botSources?.length ? this._botSources : richResponseSources
            },
            ...(this._botMeta ?? {}),
            ...notif
          }
        },
        ...this._extraPayload,
        botForwardedMessage: {
          message: {
            richResponseMessage: {
              messageType: 1,
              submessages: includesSubmessages ? await awaitAll(this._submessages) : [],
              unifiedResponse: {
                data: includesUnifiedResponse
                  ? Buffer.from(
                      Toolkit.stringifyEscaped({
                        response_id: this._responseId,
                        sections,
                        ...((await awaitAll(this._embeddedScreens ?? [])).length
                          ? { embedded_screens: await awaitAll(this._embeddedScreens) }
                          : {})
                      })
                    ).toString("base64")
                  : ""
              },
              contextInfo: {
                ...forward,
                ...qObj,
                ...this._contextInfo
              }
            }
          }
        }
      },
      wa.richSignOn(options)
    );
  }
  async send(
    jid,
    { forwarded, notification, includesUnifiedResponse, includesSubmessages, ...options } = {}
  ) {
    const content = await this.build({
      forwarded,
      notification,
      includesUnifiedResponse,
      includesSubmessages,
      ...options
    });
    const fullMsg = wa.buildMsg(jid, content, {
      userJid: this._client.user?.id,
      ...options
    });
    const sent = await relayRich(this._client, jid, fullMsg, options);
    this._lastMessageKey = fullMsg.key;
    for (const a of this._attachments) {
      try {
        await this._client.sendMessage(jid, { [a.kind]: a.src }, { quoted: options.quoted });
      } catch (e) {
        console.warn("[rich] lampiran gagal:", e?.message || e);
      }
    }
    return sent;
  }
  async run(jid, sock, options = {}) {
    return this.send(jid, options);
  }
}
// Opsi { id, replace, insertAt } untuk semua add* (porting AIRich 4.7): hasil tambah dipindah ke posisi target.
for (const name of Object.getOwnPropertyNames(AIRich.prototype)) {
  if (!/^add[A-Z]/.test(name)) continue;
  const orig = AIRich.prototype[name];
  if (typeof orig !== "function") continue;
  AIRich.prototype[name] = function (...args) {
    const last = args.at(-1);
    const isOpt =
      args.length >= 2 &&
      last &&
      typeof last === "object" &&
      !Array.isArray(last) &&
      ("id" in last || "replace" in last || "insertAt" in last);
    if (!isOpt) return orig.apply(this, args);
    const { id, replace, insertAt, ...rest } = last;
    const before = { s: this._sections.length, m: this._submessages.length };
    const callArgs = Object.keys(rest).length ? [...args.slice(0, -1), rest] : args.slice(0, -1);
    const r = orig.apply(this, callArgs);
    if (r && typeof r.then === "function")
      return r.then(() => this._place(before, { id, replace, insertAt }));
    return this._place(before, { id, replace, insertAt });
  };
}

const richKitInternals = { awaitAll, Toolkit, wa };

class Poll extends BaseBuilder {
  constructor(client) {
    super();
    if (!client) throw new Error("Socket is required");
    this._client = client;
    this._name = "";
    this._values = [];
    this._selectableCount = 1;
    this._hideVoter = false;
    this._canAddOption = false;
    this._toAnnouncementGroup = false;
    this._correctAnswer = undefined;
    this._endDate = undefined;
  }
  setName(name) {
    if (typeof name !== "string" || !name)
      throw new TypeError("setName(name) requires a non-empty string");
    this._name = name;
    return this;
  }
  addOption(name) {
    if (typeof name !== "string" || !name)
      throw new TypeError("addOption(name) requires a non-empty string");
    this._values.push(name);
    return this;
  }
  addOptions(names) {
    if (!Array.isArray(names) || !names.length)
      throw new TypeError("addOptions(names) requires a non-empty array of strings");
    names.forEach(name => this.addOption(name));
    return this;
  }
  setOptions(names) {
    this._values = [];
    return this.addOptions(names);
  }
  removeOption(name) {
    this._values = this._values.filter(v => v !== name);
    return this;
  }
  clearOptions() {
    this._values = [];
    return this;
  }
  getOptions() {
    return [...this._values];
  }
  countOptions() {
    return this._values.length;
  }
  setSelectable(count) {
    if (typeof count !== "number" || count < 0)
      throw new TypeError("setSelectable(count) requires a non-negative number");
    this._selectableCount = count;
    return this;
  }
  setMultiSelect(canSelectMultiple = true) {
    this._selectableCount = canSelectMultiple ? 0 : 1;
    return this;
  }
  setHideVoter(hide = true) {
    this._hideVoter = hide;
    return this;
  }
  setCanAddOption(allow = true) {
    this._canAddOption = allow;
    return this;
  }
  setAnnouncementGroup(isAnnouncement = true) {
    this._toAnnouncementGroup = isAnnouncement;
    return this;
  }
  setEndDate(date) {
    this._endDate = date instanceof Date ? date : new Date(date);
    return this;
  }
  setQuiz(correctOptionName) {
    if (typeof correctOptionName !== "string" || !correctOptionName) {
      throw new TypeError("setQuiz(correctOptionName) requires a non-empty string");
    }
    this._correctAnswer = correctOptionName;
    return this;
  }
  build() {
    if (!this._name) throw new Error("Poll requires a name (use setName())");
    if (this._values.length < 2)
      throw new Error("Poll requires at least 2 options (use addOption()/addOptions())");
    if (this._correctAnswer && !this._values.includes(this._correctAnswer)) {
      throw new Error("setQuiz(correctOptionName) must match one of the added options exactly");
    }
    return {
      poll: {
        name: this._name,
        values: this._values,
        selectableCount: this._selectableCount,
        toAnnouncementGroup: this._toAnnouncementGroup,
        hideVoter: this._hideVoter,
        canAddOption: this._canAddOption,
        ...(this._endDate && {
          endDate: this._endDate
        }),
        ...(this._correctAnswer && {
          pollType: 1,
          correctAnswer: this._correctAnswer
        })
      }
    };
  }
  async send(jid, options = {}) {
    return this._client.sendMessage(jid, this.build(), options);
  }
}
export {
  richKitInternals,
  hasRichPayload,
  relayRich,
  editEnvelope,
  newMsgId,
  AIRich,
  richKit,
  Button,
  ButtonV2,
  Carousel,
  AIRich as LeafReach,
  AIRich as LeafRich,
  MESSAGE_BUILDER_VERSION,
  Poll,
  Toolkit,
  A2UI,
  sendA2UIWidget
};
