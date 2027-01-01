// Sesi percakapan AI: tersimpan di database (app.db.aiSession → Turso/SQLite), berlaku 24 jam,
// dan dilanjutkan lewat perintah yang sama atau dengan membalas jawaban bot (plugins/auto/ai-session.js).
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { PLUGINS } from "@/core/paths.js";
import * as learn from "@/api/api-learn.js";
import { saveDB } from "@/helper/utils/util.js";

export const TTL = 7 * 24 * 60 * 60 * 1000; // riwayat percakapan disimpan 7 hari
const REF_TTL = 24 * 60 * 60 * 1000; // id/state dari server lebih lama dari ini dianggap kedaluwarsa
const MAX_TURNS = 12; // pesan (user + ai) yang disimpan
const MAX_CHARS = 3000; // riwayat yang disisipkan ke prompt
const MAIN = [
  "prompt",
  "message",
  "messages",
  "msg",
  "query",
  "q",
  "text",
  "question",
  "ask",
  "input",
  "content"
];
// nama id percakapan yang dikembalikan server → nama parameter yang mungkin dibaca server
const REFS = [
  ["chat_id", "chatId"],
  ["session_id", "sessionId"],
  ["conversation_id", "conversationId"],
  ["threadId", "thread_id"],
  ["session"],
  ["state"]
];

/**
 * AI obrolan yang dikenal — dibaca dari `const API = {...}` pada tiap plugin saat dibutuhkan,
 * bukan dari chat-specs.json. Keluarga yang terbukti menjawab obrolan (api-learn.js) ikut diakui.
 * { id: { name, title, spec, action?, state? } }
 */
// kunci respons yang menandakan jawaban obrolan (teks) atau media
const TEXT_RESP =
  /^(answer|response|reply|content|text|message|result|output|translation|transcript|lyrics)$/i;
const MEDIA_RESP =
  /^(image|imageurl|image_url|img|photo|video|videourl|video_url|audio|audiourl|music)$/i;

let _chats = null;

function scanPlugins() {
  const out = {};
  const seen = new Set();
  const walk = dir => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        walk(full);
        continue;
      }
      if (!e.name.endsWith(".js")) continue;
      let src;
      try {
        src = readFileSync(full, "utf8");
      } catch {
        continue;
      }
      const gen = /^const API = (\{.*\});$/m.exec(src)?.[1];
      if (!gen) continue;
      let api;
      try {
        api = JSON.parse(gen);
      } catch {
        continue;
      }
      const id = api?.id;
      if (!id || seen.has(id) || !/^(ai|gpt)\//.test(id)) continue;
      const actions = api.actions ?? [];
      const chatAction = actions.includes("chat");
      if (!MAIN.includes(api.primary) && !chatAction) continue;
      if ((api.required ?? []).some(r => r === "action") && !chatAction) continue;
      const resp = api.resp ?? [];
      const textish = api.kind === "text" || resp.some(k => TEXT_RESP.test(k));
      const mediash =
        ["image", "video", "audio"].includes(api.kind) || resp.some(k => MEDIA_RESP.test(k));
      if (!learn.isChat(id) && !chatAction && !textish) continue; // tanpa bukti jawaban teks
      if (mediash && !textish && !chatAction && !learn.isChat(id)) continue;
      seen.add(id);
      out[id] = {
        name: api.name,
        title: api.title ?? api.name,
        spec: api,
        ...((api.actions ?? []).includes("chat") ? { action: true } : {}),
        ...(api.resp?.some(r =>
          /^(sessionId|session_id|chat_id|conversationId|threadId|state)$/i.test(r)
        )
          ? { state: true }
          : {})
      };
    }
  };
  walk(PLUGINS);
  return out;
}

/** Peta AI obrolan (dibangun sekali, bisa dipaksa ulang lewat rebuildChats()). */
export function chats() {
  if (!_chats) _chats = scanPlugins();
  return _chats;
}

export function rebuildChats() {
  _chats = null;
  return chats();
}

/** Tetap bisa dipakai seperti objek: CHATS[id], Object.values(CHATS). */
export const CHATS = new Proxy(
  {},
  {
    get: (_, k) => (typeof k === "string" ? chats()[k] : undefined),
    has: (_, k) => typeof k === "string" && k in chats(),
    ownKeys: () => Reflect.ownKeys(chats()),
    getOwnPropertyDescriptor: (_, k) => {
      const v = typeof k === "string" ? chats()[k] : undefined;
      return v ? { enumerable: true, configurable: true, value: v } : undefined;
    }
  }
);

const plain = s =>
  String(s ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/** Sesi hilang (database baru / sudah lama): kenali AI-nya dari judul jawaban bot yang dibalas. */
export function fromTitle(chat, sender, quotedText) {
  const lines = String(quotedText ?? "").split("\n");
  const title = plain(lines[0]);
  if (!title || lines.length < 2) return null;
  const hit = Object.values(CHATS).find(c => plain(c.title) === title || plain(c.name) === title);
  if (!hit) return null;
  const session = getSession(chat, sender, hit.spec);
  if (!session.history.length) {
    const answer = lines
      .slice(1)
      .join("\n")
      .replace(/Balas pesan ini.*$/s, "")
      .trim();
    if (answer) session.history.push({ role: "assistant", content: answer.slice(0, 1500) });
  }
  return session;
}

/** buang id/state server yang sudah terlalu lama (riwayat tetap dipakai) */
const refresh = s => {
  if (s && Date.now() - s.updatedAt >= REF_TTL) s.ref = {};
  return s;
};

/** Hanya AI obrolan: masukan teks, tanpa gambar/action wajib, dan bukan pembuat media. */
export function isChat(f) {
  return (
    /^(ai|gpt)\//.test(f.id) &&
    MAIN.includes(f.primary) &&
    !f.required.some(r => r === "action" || r === f.image) &&
    !["image", "video", "audio"].includes(f.kind)
  );
}

const table = () => (app.db ? (app.db.aiSession ??= {}) : null);
const keyOf = (chat, sender, id) => `${chat}|${sender}|${id}`;
const alive = s => s && Date.now() - s.updatedAt < TTL;

function prune(all) {
  for (const [k, s] of Object.entries(all)) if (!alive(s)) delete all[k];
}

export function getSession(chat, sender, spec, { fresh = false } = {}) {
  const all = table();
  const old = all?.[keyOf(chat, sender, spec.id)];
  if (!fresh && alive(old)) return refresh(old);
  return { chat, sender, spec, history: [], ids: [], ref: {}, last: "", updatedAt: Date.now() };
}

/** Sesi di chat ini yang jawabannya sedang dibalas (cocok id pesan, atau isi teksnya). */
export function findByReply(chat, quotedId, quotedText) {
  const list = Object.values(table() ?? {}).filter(s => s.chat === chat && alive(s));
  const byId = quotedId && list.find(s => s.ids.includes(quotedId));
  if (byId) return refresh(byId);
  const head = String(quotedText ?? "").replace(/\s+/g, " ");
  return refresh(list.find(s => s.last.length >= 20 && head.includes(s.last))) ?? null;
}

export function listSessions(chat, sender) {
  return Object.values(table() ?? {}).filter(
    s => s.chat === chat && s.sender === sender && alive(s)
  );
}

export function clearSessions(chat, sender) {
  const all = table();
  let n = 0;
  for (const s of listSessions(chat, sender)) {
    delete all[keyOf(chat, sender, s.spec.id)];
    n++;
  }
  if (n) saveDB();
  return n;
}

const transcript = history => {
  const lines = history.map(h => `${h.role === "user" ? "User" : "AI"}: ${h.content}`);
  while (lines.length > 1 && lines.join("\n").length > MAX_CHARS) lines.shift();
  return lines.join("\n").slice(-MAX_CHARS);
};

// id sesinya diterima server tetapi percakapan tidak berlanjut (hasil tes) → selalu pakai riwayat
const NO_REF = new Set(
  [
    "ease-mate",
    "yollo",
    "aiapp",
    "atomesus",
    "asynt-ai",
    "sahabat-ai",
    "template",
    "unlimitedai-chat"
  ].map(n => "ai/" + n)
);

/** Tambahkan konteks ke parameter yang akan dikirim. Id dari server diutamakan; kalau tidak ada, riwayat disisipkan. */
export function withHistory(sent, session, main, known) {
  if (!session?.history.length) return sent;
  const out = { ...sent };
  let hasRef = false;
  for (const [name, value] of Object.entries(NO_REF.has(session.spec?.id) ? {} : session.ref))
    if (known.includes(name)) {
      out[name] ??= value;
      hasRef = true;
    }
  if (hasRef || !main || typeof out[main] !== "string") return out;
  if (main === "messages")
    out.messages = JSON.stringify([...session.history, { role: "user", content: out.messages }]);
  else
    out[main] =
      `Percakapan sebelumnya:\n${transcript(session.history)}\n\nLanjutkan. Pesan baru dari User: ${out[main]}`;
  return out;
}

/** Ambil id percakapan yang dikembalikan server (di akar respons atau di result/data). */
export function refsFrom(data, known) {
  const ref = {};
  for (const names of REFS)
    for (const box of [data, data?.result, data?.data]) {
      const name =
        box &&
        typeof box === "object" &&
        names.find(n => ["string", "number"].includes(typeof box[n]));
      if (!name) continue;
      const target = names.find(n => known.includes(n));
      if (target) ref[target] = box[name];
      break;
    }
  return ref;
}

export function record(session, question, answer, messageId, ref) {
  const all = table();
  if (!all) return;
  prune(all);
  session.history.push({ role: "user", content: String(question).slice(0, 1500) });
  session.history.push({ role: "assistant", content: String(answer).slice(0, 1500) });
  session.history = session.history.slice(-MAX_TURNS);
  if (!NO_REF.has(session.spec.id)) Object.assign(session.ref, ref);
  if (messageId) session.ids = [...session.ids, messageId].slice(-20);
  session.last = String(answer).replace(/\s+/g, " ").slice(0, 60);
  session.updatedAt = Date.now();
  all[keyOf(session.chat, session.sender, session.spec.id)] = session;
  saveDB();
}
