// Penyimpanan paste (berbagi kode) sederhana: satu file JSON di storage/data. Membuat paste butuh login dashboard; membaca lewat tautan publik.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DATA } from "@/core/paths.js";

import { autobind } from "@/helper/autobind.js";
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

/** paste: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class PasteService {
  constructor() {
    autobind(this, ["load", "save", "purge", "create", "get", "list", "remove"]);
  }

  load() {
    if (store) return store;
    try {
      store = JSON.parse(fs.readFileSync(FILE, "utf-8"));
    } catch {
      store = {};
    }
    return store;
  }

  save() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        fs.mkdirSync(path.dirname(FILE), { recursive: true });
        fs.writeFileSync(FILE, JSON.stringify(store));
      } catch {}
    }, 300);
  }

  purge() {
    const s = this.load();
    const now = Date.now();
    let changed = false;
    for (const [k, v] of Object.entries(s))
      if (v.expiresAt && v.expiresAt < now) (delete s[k], (changed = true));
    if (changed) this.save();
  }

  create({ title, lang, code, expire } = {}) {
    const s = this.load();
    this.purge();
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
    this.save();
    return s[key];
  }

  get(key, { count = false } = {}) {
    this.purge();
    const v = this.load()[String(key).toLowerCase()];
    if (!v) return null;
    if (count) {
      v.views++;
      this.save();
    }
    return v;
  }

  list() {
    this.purge();
    return Object.values(this.load())
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 100)
      .map(({ code, ...m }) => ({ ...m, lines: code.split("\n").length, size: code.length }));
  }

  remove(key) {
    const s = this.load();
    const had = key in s;
    delete s[key];
    if (had) this.save();
    return had;
  }
}
const pasteService = new PasteService();
const load = pasteService.load;
const save = pasteService.save;
const purge = pasteService.purge;
const create = pasteService.create;
const get = pasteService.get;
const list = pasteService.list;
const remove = pasteService.remove;
const clean = s =>
  String(s ?? "")
    .replaceAll(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replaceAll("\r\n", "\n");


export { create, get, list, remove, LANGS, EXPIRE, MAX_CODE };

export { pasteService };
