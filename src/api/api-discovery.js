// Penemuan spesifikasi API otomatis — tanpa berkas data manual (api-spec.json / chat-specs.json).
//
// Sumber kebenaran ada di server API sendiri:
//   GET /api/routes              → 3.000+ rute: path, parameter, wajib (satu permintaan, ±400 KB)
//   GET /api/openapi?index=1     → [path, metode, kategori, nama] untuk seluruh rute
// Keduanya dibuat otomatis oleh server dari metadata route, jadi tidak perlu generate ulang manual.
//
// Hasilnya disimpan sebagai cache di src/storage/data/api-spec-auto.json (dibuat sendiri saat bot jalan),
// lalu disegarkan berkala. Bila cache belum ada dan jaringan mati, bot tetap jalan memakai spesifikasi
// yang dibawa tiap plugin (`const API = {...}`) + hasil belajar dari panggilan sungguhan (api-learn.js).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { DATA } from "@/core/paths.js";
import { apiBase, normalizeBase } from "@/render/api-base.js";
import { app } from "@/core/state.js";
import http from "@/core/http.js";

const CACHE = path.join(DATA, "api-spec-auto.json");
const CACHE_INDEX = path.join(DATA, "api-index-auto.json");
const DEFAULT_TTL = 12 * 60 * 60 * 1000; // 12 jam
const TIMEOUT = 45_000;

const state = {
  spec: {}, // { "download/spotify": { 8: { p, r, o }, 9: {...} } }
  index: [], // [[path, [metode], kategori, nama]]
  at: 0,
  base: "",
  routes: 0,
  families: 0,
  refreshing: null,
  lastError: "",
  timer: null
};

const readJson = (file, fallback) => {
  try {
    return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : fallback;
  } catch {
    return fallback;
  }
};
const writeJson = (file, value) => {
  try {
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

/** Alamat dasar yang dicoba: domain utama, lalu domain cadangan. */
function bases() {
  const list = [apiBase(), normalizeBase(app.config?.api?.wudysoftFallback, "")].filter(Boolean);
  return [...new Set(list)];
}

async function getJson(route) {
  let lastError;
  for (const base of bases()) {
    try {
      const res = await http.request({
        url: `${base}${route}`,
        method: "GET",
        responseType: "arraybuffer",
        timeout: TIMEOUT
      });
      const text = Buffer.from(res.data).toString("utf8");
      return { data: JSON.parse(text), base };
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError ?? new Error("API tidak terjangkau");
}

/** "/api/download/spotify/v8" → { id: "download/spotify", ver: 8 } */
function splitPath(p) {
  const segs = String(p ?? "")
    .replace(/^\/api\/?/, "")
    .split("/")
    .filter(Boolean);
  if (!segs.length) return null;
  const last = segs[segs.length - 1];
  const m = /^v(\d+)$/i.exec(last);
  const ver = m ? Number(m[1]) : 0;
  const id = (m ? segs.slice(0, -1) : segs).join("/");
  return id ? { id, ver } : null;
}

/** Daftar rute server → spesifikasi per keluarga/versi. */
function buildSpec(routes) {
  const spec = {};
  let n = 0;
  for (const r of routes) {
    const hit = splitPath(r?.path);
    if (!hit) continue;
    const params = Array.isArray(r.params) ? r.params : [];
    const p = [...new Set(params.map(x => String(x?.name ?? "")).filter(Boolean))];
    if (!p.length) continue; // rute tanpa parameter: aturan versi tidak perlu
    const req = params.filter(x => x?.required).map(x => String(x.name));
    const entry = { p, ...(req.length ? { r: [...new Set(req)] } : {}), o: 1 };
    (spec[hit.id] ??= {})[hit.ver] = entry;
    n++;
  }
  return { spec, routes: n };
}

/** Indeks ringkas: kategori + nama tiap keluarga (untuk menu & perintah otomatis). */
function buildIndex(rows) {
  const out = [];
  for (const row of rows ?? []) {
    if (!Array.isArray(row)) continue;
    const [p, methods, category, name] = row;
    const hit = splitPath(p);
    if (!hit) continue;
    out.push([hit.id, hit.ver, String(category ?? ""), String(name ?? "")]);
  }
  return out;
}

function adopt(spec, index, meta = {}) {
  state.spec = spec ?? {};
  state.index = index ?? [];
  state.families = Object.keys(state.spec).length;
  state.routes =
    meta.routes ?? Object.values(state.spec).reduce((a, v) => a + Object.keys(v).length, 0);
  state.at = meta.at ?? Date.now();
  state.base = meta.base ?? state.base;
  state.lastError = "";
}

/** Muat cache dari disk sekali saat modul dimuat (sinkron, tanpa jaringan). */
function loadCache() {
  const spec = readJson(CACHE, null);
  if (!spec?.families) return false;
  adopt(spec.families, readJson(CACHE_INDEX, []), {
    at: Number(spec.at) || 0,
    base: spec.base || "",
    routes: Number(spec.routes) || 0
  });
  return true;
}
loadCache();

/** Spesifikasi yang sedang dipakai (objek hidup, ikut berubah setelah penyegaran). */
export const spec = () => state.spec;

/** Spesifikasi satu versi; null bila server tidak memberi daftar parameter. */
export function routeOf(id, ver) {
  const r = state.spec?.[id]?.[ver || 0];
  return r?.p?.length ? r : null;
}

export const stats = () => ({
  at: state.at,
  age: state.at ? Date.now() - state.at : null,
  base: state.base,
  routes: state.routes,
  families: state.families,
  versions: Object.values(state.spec ?? {}).reduce((a, v) => a + Object.keys(v).length, 0),
  refreshing: Boolean(state.refreshing),
  lastError: state.lastError
});

export const isFresh = (ttl = DEFAULT_TTL) => Boolean(state.at) && Date.now() - state.at < ttl;

/** Semua keluarga yang dikenal server: [{ id, category, name, versions }] */
export function families() {
  const map = new Map();
  for (const [id, versions] of Object.entries(state.spec ?? {})) {
    map.set(id, {
      id,
      category: id.split("/")[0] || "",
      name: id.split("/").pop() || id,
      versions: Object.keys(versions)
        .map(Number)
        .sort((a, b) => a - b)
    });
  }
  for (const [id, ver, category, name] of state.index) {
    const cur = map.get(id);
    if (cur) {
      if (category) cur.category = category;
      if (name) cur.label = name;
      if (ver && !cur.versions.includes(ver)) cur.versions.push(ver);
    } else
      map.set(id, {
        id,
        category: category || id.split("/")[0],
        name: name || id.split("/").pop(),
        versions: ver ? [ver] : []
      });
  }
  return [...map.values()];
}

export const family = id => families().find(f => f.id === id) ?? null;

/** Cari keluarga berdasarkan potongan nama (untuk .api cari). */
export const find = q => {
  const s = String(q ?? "").toLowerCase();
  if (!s) return [];
  return families().filter(
    f =>
      f.id.toLowerCase().includes(s) ||
      String(f.label ?? "")
        .toLowerCase()
        .includes(s)
  );
};

/**
 * Segarkan spesifikasi dari server. Aman dipanggil berkali-kali: permintaan yang sedang jalan dipakai bersama.
 * @returns {Promise<{ok:boolean, routes?:number, families?:number, at?:number, error?:string}>}
 */
export function refresh({ force = false } = {}) {
  if (state.refreshing) return state.refreshing;
  if (!force && isFresh()) return Promise.resolve({ ok: true, ...stats(), cached: true });
  state.refreshing = (async () => {
    const started = Date.now();
    try {
      const routes = await getJson("/api/routes");
      const { spec: built, routes: count } = buildSpec(routes.data);
      if (!count) throw new Error("server tidak mengirim rute");
      let index = [];
      try {
        const oa = await getJson("/api/openapi?index=1");
        index = buildIndex(oa.data?.rows);
      } catch {
        index = state.index; // indeks hanya untuk label; kegagalan tidak menggagalkan penyegaran
      }
      adopt(built, index, { at: Date.now(), base: routes.base, routes: count });
      writeJson(CACHE, {
        at: state.at,
        base: state.base,
        routes: state.routes,
        families: state.spec
      });
      if (index.length) writeJson(CACHE_INDEX, index);
      return {
        ok: true,
        routes: count,
        families: state.families,
        at: state.at,
        ms: Date.now() - started
      };
    } catch (e) {
      state.lastError = e?.message ?? String(e);
      return { ok: false, error: state.lastError, cached: state.families > 0 };
    } finally {
      state.refreshing = null;
    }
  })();
  return state.refreshing;
}

/** Penyegaran berkala di latar belakang (idempoten). */
export function startAutoRefresh({ ttl = DEFAULT_TTL, intervalMs = 30 * 60 * 1000 } = {}) {
  if (state.timer) return state.timer;
  const tick = () => {
    if (!isFresh(ttl)) refresh().catch(() => {});
  };
  state.timer = setInterval(tick, intervalMs);
  state.timer.unref?.();
  // jangan menahan start: cache lama tetap dipakai sementara data baru diambil
  setTimeout(tick, 4000).unref?.();
  return state.timer;
}

export function stopAutoRefresh() {
  if (state.timer) clearInterval(state.timer);
  state.timer = null;
}

export default {
  spec,
  routeOf,
  stats,
  isFresh,
  families,
  family,
  find,
  refresh,
  startAutoRefresh,
  stopAutoRefresh
};
