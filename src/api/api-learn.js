// Belajar dari panggilan sungguhan — pengganti laporan uji manual.
//
// Setiap panggilan plugin hasil generate memberi tahu berkas ini hasilnya:
//   • versi yang menjawab → dicatat "ok" (dipakai lebih dulu pada panggilan berikutnya)
//   • versi 404/410      → dicatat "mati" (tidak dicoba lagi)
//   • pesan "Parameter 'x' wajib diisi" → nama parameter dipelajari, panggilan berikutnya mengisinya sendiri
//   • jawaban berupa obrolan → keluarga itu ditandai "chat" (dipakai sesi AI tanpa chat-specs.json)
// Data disimpan di src/storage/data/api-learned.json, jadi pengetahuan bertahan setelah restart.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { DATA } from "@/core/paths.js";

const FILE = path.join(DATA, "api-learned.json");
const SAVE_DELAY = 800;
const MAX_OK = 24; // versi "ok" yang diingat per keluarga

const empty = () => ({ at: 0, families: {} });
const store = (() => {
  try {
    const raw = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : null;
    return raw?.families ? raw : empty();
  } catch {
    return empty();
  }
})();

let timer = null;
function save() {
  if (timer) return;
  timer = setTimeout(() => {
    timer = null;
    try {
      mkdirSync(path.dirname(FILE), { recursive: true });
      store.at = Date.now();
      writeFileSync(FILE, JSON.stringify(store));
    } catch {}
  }, SAVE_DELAY);
  timer.unref?.();
}

/** Simpan segera (dipakai saat bot berhenti / perintah .api simpan). */
export function flush() {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  try {
    mkdirSync(path.dirname(FILE), { recursive: true });
    store.at = Date.now();
    writeFileSync(FILE, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

const entry = id => (store.families[id] ??= { ok: [], dead: [], params: {}, at: 0 });
const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);

/** Versi yang menjawab dengan baik. */
export function noteOk(id, ver, extra = {}) {
  if (!id) return;
  const e = entry(id);
  const v = num(ver);
  e.ok = [v, ...e.ok.filter(x => x !== v)].slice(0, MAX_OK);
  e.dead = e.dead.filter(x => x !== v);
  e.at = Date.now();
  if (extra.kind) e.kind = extra.kind;
  if (Array.isArray(extra.resp) && extra.resp.length)
    e.resp = [...new Set([...extra.resp, ...(e.resp ?? [])])].slice(0, 40);
  if (extra.chat) e.chat = 1;
  save();
}

/** Versi yang sudah tidak ada di server (404/410). */
export function noteDead(id, ver) {
  if (!id) return;
  const e = entry(id);
  const v = num(ver);
  e.dead = [...new Set([...e.dead, v])].slice(0, 40);
  e.ok = e.ok.filter(x => x !== v);
  e.at = Date.now();
  save();
}

/** Nama parameter yang diminta server (dari pesan galat). */
export function noteParam(id, ver, name) {
  if (!id || !name) return;
  const e = entry(id);
  const v = num(ver);
  const list = (e.params[v] ??= []);
  if (!list.includes(name)) list.push(name);
  e.at = Date.now();
  save();
}

/** Keluarga ini menjawab seperti obrolan (teks bebas, bukan media). */
export function noteChat(id, on = true) {
  if (!id) return;
  const e = entry(id);
  e.chat = on ? 1 : 0;
  e.at = Date.now();
  save();
}

export const okVersions = id => store.families[id]?.ok ?? [];
export const deadVersions = id => new Set(store.families[id]?.dead ?? []);
export const paramsOf = (id, ver) => store.families[id]?.params?.[num(ver)] ?? [];
export const isChat = id => Boolean(store.families[id]?.chat);
export const kindOf = id => store.families[id]?.kind ?? null;
export const respOf = id => store.families[id]?.resp ?? [];

/** Versi mati tidak perlu dicoba lagi. */
export const isDead = (id, ver) => deadVersions(id).has(num(ver));

/** Gabungan peta bawaan (WORKING) dengan hasil belajar; versi mati dibuang, hasil belajar didahulukan. */
export function workingMap(staticMap = {}) {
  const out = {};
  const ids = new Set([...Object.keys(staticMap ?? {}), ...Object.keys(store.families)]);
  for (const id of ids) {
    const dead = deadVersions(id);
    const learned = okVersions(id);
    const base = Array.isArray(staticMap?.[id]) ? staticMap[id] : [];
    out[id] = [...new Set([...learned, ...base])].filter(v => !dead.has(num(v)));
  }
  return out;
}

export function summary() {
  const fams = Object.entries(store.families);
  return {
    at: store.at,
    families: fams.length,
    ok: fams.filter(([, e]) => e.ok?.length).length,
    dead: fams.reduce((a, [, e]) => a + (e.dead?.length ?? 0), 0),
    chats: fams.filter(([, e]) => e.chat).length,
    params: fams.reduce(
      (a, [, e]) => a + Object.values(e.params ?? {}).reduce((b, l) => b + l.length, 0),
      0
    )
  };
}

export function detail(id) {
  const e = store.families[id];
  if (!e) return null;
  return {
    id,
    ok: e.ok ?? [],
    dead: e.dead ?? [],
    params: e.params ?? {},
    chat: Boolean(e.chat),
    kind: e.kind ?? null,
    at: e.at ?? 0
  };
}

/** Lupakan hasil belajar satu keluarga, atau semuanya. */
export function forget(id) {
  if (id) delete store.families[id];
  else store.families = {};
  flush();
}

export default {
  noteOk,
  noteDead,
  noteParam,
  noteChat,
  okVersions,
  deadVersions,
  paramsOf,
  isChat,
  kindOf,
  respOf,
  isDead,
  workingMap,
  summary,
  detail,
  forget,
  flush
};
