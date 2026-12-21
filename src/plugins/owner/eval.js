import { createRequire } from "node:module";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { format } from "node:util";

import axios from "axios";
import vm from "node:vm";

/** Cek sintaks bawaan Node (menggantikan paket syntax-error): pesan galat + baris, atau null. */
function syntaxerror(code, filename) {
  try {
    new vm.Script(`(async () => {\n${code}\n})`, { filename });
    return null;
  } catch (e) {
    if (!(e instanceof SyntaxError)) return null;
    const line = String(e.stack || "").split("\n").slice(0, 4).join("\n");
    return line.replace(/(:\d+)/, m => `:${Math.max(1, Number(m.slice(1)) - 1)}`);
  }
}

import * as Wa from "@/client/wa/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
class CustomArray extends Array {
  constructor(...args) {
    if (typeof args[0] === "number") return super(Math.min(args[0], 1e4));
    else return super(...args);
  }
}

function getSafeQuoted(target, fallbackMsg) {
  if (!target || typeof target !== "object") return undefined;
  const q = target.fakeObj || target.vM || target;
  if (q.key && typeof q.key === "object") {
    let msgObj = q.message;
    if (!msgObj || typeof msgObj !== "object" || Object.keys(msgObj).length === 0) {
      msgObj = {
        conversation: q.text || q.body || q.caption || " "
      };
    }
    return {
      key: q.key,
      message: msgObj,
      messageTimestamp: q.messageTimestamp || Math.floor(Date.now() / 1e3)
    };
  }
  if (fallbackMsg?.key && fallbackMsg?.message) {
    return fallbackMsg;
  }
  return undefined;
}
export default {
  name: "eval",
  aliases: [">", "=>", "ev", "e"],
  description:
    "Menjalankan kode JavaScript (Teks, Auto-Return, Reply File Dokumen .js, & URL). Akses langsung: app (state aplikasi), db (= app.db), Wa, sock/ctx/msg.",
  category: "Owner",
  owner: true,
  async execute({ sock, ctx, msg, app }) {
    let rawCode = "";
    const chatId = ctx.chat || ctx.id || msg?.key?.remoteJid;
    const safeQuoted = getSafeQuoted(msg, msg);
    async function sendSafe(text, customQuoted = safeQuoted) {
      try {
        return await ctx.send.to(
          chatId,
          {
            text
          },
          {
            quoted: customQuoted
          }
        );
      } catch {
        return await ctx.send.to(chatId, {
          text
        });
      }
    }
    try {
      const textQuery = (
        ctx.query || (ctx.args && ctx.args.length > 0 ? ctx.args.join(" ") : "")
      ).trim();
      const isQuotedDoc = Boolean(
        ctx.quoted &&
        (ctx.quoted.isMedia ||
          ctx.quoted.mediaType === "document" ||
          ctx.quoted.msgType === "documentMessage" ||
          /javascript|text|json|octet-stream/i.test(ctx.quoted.mimetype || "") ||
          /\.(js|json|txt|cjs|mjs)$/i.test(ctx.quoted.fileName || ctx.quoted.msg?.fileName || ""))
      );
      const isDirectDoc = Boolean(
        !ctx.quoted &&
        (ctx.isMedia ||
          ctx.mediaType === "document" ||
          ctx.msgType === "documentMessage" ||
          /javascript|text|json|octet-stream/i.test(ctx.mimetype || "") ||
          /\.(js|json|txt|cjs|mjs)$/i.test(ctx.fileName || ctx.msg?.fileName || ""))
      );
      if (textQuery) {
        rawCode = textQuery;
      } else if (isQuotedDoc || isDirectDoc) {
        await ctx.react?.("⏳");
        const target = isQuotedDoc ? ctx.quoted : ctx;
        let buffer = null;
        if (typeof target.download === "function") {
          buffer = await target.download();
        } else if (typeof ctx.download === "function") {
          buffer = await ctx.download(target);
        }
        if (buffer && Buffer.isBuffer(buffer)) {
          rawCode = buffer.toString("utf-8").trim();
        }
      } else if (ctx.quoted?.text || ctx.quoted?.caption || ctx.quoted?.body) {
        rawCode = (ctx.quoted.text || ctx.quoted.caption || ctx.quoted.body || "").trim();
      }
      if (/^https?:\/\/[^\s]+$/i.test(rawCode)) {
        await ctx.react?.("⏳");
        const res = await axios.get(rawCode, {
          responseType: "text",
          headers: {
            "User-Agent": "Mozilla/5.0"
          },
          timeout: 2e4
        });
        rawCode = typeof res.data === "string" ? res.data.trim() : JSON.stringify(res.data);
      }
      if (!rawCode) {
        return ctx.fail("Masukkan kode JavaScript, reply file .js/dokumen, atau kirim link.");
      }
      await ctx.react?.("⏳");
      let _return;
      let _syntax = "";
      let _text = rawCode;
      let exec;
      const evalArgs = [
        "print",
        "sock",
        "conn",
        "ctx",
        "m",
        "msg",
        "require",
        "app",
        "db",
        "Wa",
        "zapo",
        "proto",
        "buildMsg",
        "prepMedia",
        "Array",
        "process",
        "module",
        "exports",
        "argument"
      ];
      try {
        exec = new (async () => {}).constructor(...evalArgs, "return " + rawCode);
        _text = "return " + rawCode;
      } catch {
        exec = new (async () => {}).constructor(...evalArgs, rawCode);
        _text = rawCode;
      }
      try {
        let i = 15;
        const f = {
          exports: {}
        };
        _return = await exec.call(
          sock,
          async (...args) => {
            if (--i < 1) return;
            console.log(...args);
            return await sendSafe(format(...args));
          },
          sock,
          sock,
          ctx,
          ctx,
          msg,
          require,
          app,
          app.db,
          Wa,
          Wa,
          Wa.proto,
          Wa.buildMsg,
          Wa.prepMedia,
          CustomArray,
          process,
          f,
          f.exports,
          [sock, ctx, msg]
        );
        await ctx.react?.("✅");
      } catch (e) {
        await ctx.react?.("❌");
        const err = syntaxerror(_text, "Execution Function");
        if (err) _syntax = "```\n" + err + "\n```\n\n";
        _return = e;
      }
      const output = _syntax + format(_return);
      if (output.length > 3e4) {
        const fileBuffer = Buffer.from(output, "utf-8");
        await ctx.send.to(
          chatId,
          {
            document: fileBuffer,
            mimetype: "text/plain",
            fileName: "eval_output.txt",
            caption: "⚠️ *Output terlalu panjang, dikirim sebagai dokumen txt.*"
          },
          {
            quoted: safeQuoted
          }
        );
      } else {
        await sendSafe(output);
      }
    } catch (errGlobal) {
      await ctx.react?.("❌");
      await sendSafe(`❌ *Eval Error:*\n\`\`\`\n${format(errGlobal)}\n\`\`\``, undefined);
    }
  }
};
