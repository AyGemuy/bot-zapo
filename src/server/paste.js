// Penyimpanan paste (berbagi kode) sederhana: satu file JSON di storage/data. Membuat paste butuh login dashboard; membaca lewat tautan publik.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DATA } from "@/core/paths.js";

const FILE = path.join(DATA, "pastes.json");
const MAX_CODE = 200_000;
const MAX_ITEMS = 2000;
const LANGS = [
  "text",
  "javascript",
  "typescript",
  "json",
  "python",
  "html",
  "css",
  "bash",
  "php",
  "java",
  "c",
  "cpp",
  "csharp",
  "go",
  "rust",
  "sql",
  "yaml",
  "markdown"
];
const EXPIRE = { never: 0, "1h": 36e5, "1d": 864e5, "7d": 6048e5, "30d": 2592e6 };

let store = null;
let timer = null;

function load() {
  if (store) return store;
  try {
    store = JSON.parse(fs.readFileSync(FILE, "utf-8"));
  } catch {
    store = {};
  }
  return store;
}
function save() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try {
      fs.mkdirSync(path.dirname(FILE), { recursive: true });
      fs.writeFileSync(FILE, JSON.stringify(store));
    } catch {}
  }, 300);
}
function purge() {
  const s = load();
  const now = Date.now();
  let changed = false;
  for (const [k, v] of Object.entries(s))
    if (v.expiresAt && v.expiresAt < now) (delete s[k], (changed = true));
  if (changed) save();
}
const clean = s =>
  String(s ?? "")
    .replaceAll(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replaceAll("\r\n", "\n");

function create({ title, lang, code, expire } = {}) {
  const s = load();
  purge();
  const body = clean(code);
  if (!body.trim()) throw Object.assign(new Error("Kode kosong."), { status: 400 });
  if (body.length > MAX_CODE)
    throw Object.assign(new Error(`Kode terlalu panjang (maks ${MAX_CODE / 1000} KB).`), {
      status: 413
    });
  if (Object.keys(s).length >= MAX_ITEMS) {
    const oldest = Object.entries(s).sort((a, b) => a[1].createdAt - b[1].createdAt)[0];
    if (oldest) delete s[oldest[0]];
  }
  let key;
  do
    key = crypto
      .randomBytes(6)
      .toString("base64url")
      .replaceAll(/[-_]/g, "x")
      .slice(0, 8)
      .toLowerCase();
  while (s[key]);
  const ttl = EXPIRE[expire] ?? 0;
  s[key] = {
    key,
    title: clean(title).trim().slice(0, 80) || "Tanpa judul",
    lang: LANGS.includes(lang) ? lang : "text",
    code: body,
    createdAt: Date.now(),
    expiresAt: ttl ? Date.now() + ttl : 0,
    views: 0
  };
  save();
  return s[key];
}
function get(key, { count = false } = {}) {
  purge();
  const v = load()[String(key).toLowerCase()];
  if (!v) return null;
  if (count) {
    v.views++;
    save();
  }
  return v;
}
function list() {
  purge();
  return Object.values(load())
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 100)
    .map(({ code, ...m }) => ({ ...m, lines: code.split("\n").length, size: code.length }));
}
function remove(key) {
  const s = load();
  const had = key in s;
  delete s[key];
  if (had) save();
  return had;
}

export { create, get, list, remove, LANGS, EXPIRE, MAX_CODE };
