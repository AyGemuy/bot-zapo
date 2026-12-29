// Domain API cadangan: bila domain utama (config.api.wudysoft) rusak, pindah ke config.api.wudysoftFallback.
// Dicek saat bot mulai, tiap 5 menit, dan saat sebuah permintaan gagal. Domain utama dipakai lagi begitu pulih.
import axios from "axios";
import chalk from "chalk";
import http from "@/core/http.js";
import { app } from "@/core/state.js";
import { normalizeBase } from "@/render/api-base.js";

const CHECK_MS = 5 * 60e3;
const DOWN = new Set([502, 503, 504, 520, 521, 522, 523, 524, 525, 526, 530]);
let bases = [];
let checking = null;
let lastCheck = 0;

const probe = axios.create({ timeout: 8e3, headers: { "User-Agent": "Mozilla/5.0 (compatible; ZapoClient/1.0)" } });

/** Sehat = /api/health membalas JSON (halaman parkir / HTML error dianggap rusak). */
async function healthy(base) {
  try {
    const { data } = await probe.get(`${base}/api/health`);
    return Boolean(data && typeof data === "object" && data.status);
  } catch {
    return false;
  }
}

function pickApiBase() {
  return (checking ??= (async () => {
    lastCheck = Date.now();
    for (const base of bases) {
      if (!(await healthy(base))) continue;
      if (app.config.api.wudysoft !== base) {
        console.warn(chalk.yellow(`[ API ] Memakai ${base}`));
        app.config.api.wudysoft = base;
      }
      return base;
    }
    console.warn(chalk.yellow(`[ API ] Tidak ada domain API yang sehat, tetap ${app.config.api.wudysoft}`));
    return app.config.api.wudysoft;
  })().finally(() => (checking = null)));
}

const baseOf = url => bases.find(b => url === b || url?.startsWith(`${b}/`));

/** Permintaan ke salah satu domain dialihkan ke domain aktif (termasuk URL yang sudah dibentuk plugin saat dimuat). */
function attach(instance) {
  instance.interceptors.request.use(config => {
    const from = baseOf(config.url);
    if (from && from !== app.config.api.wudysoft) config.url = app.config.api.wudysoft + config.url.slice(from.length);
    return config;
  });
  instance.interceptors.response.use(undefined, async error => {
    const config = error.config;
    const from = baseOf(config?.url);
    const status = error.response?.status;
    // hanya kegagalan domain/server (bukan 4xx), dan jangan terlalu sering mengecek
    if (!from || (status && !DOWN.has(status)) || error.code === "ERR_CANCELED") throw error;
    if (Date.now() - lastCheck > 30e3) await pickApiBase();
    else await checking;
    // hanya GET yang diulang agar POST tidak terkirim dua kali
    if (config.__retried || app.config.api.wudysoft === from || String(config.method).toLowerCase() !== "get") throw error;
    config.__retried = true;
    return instance.request(config);
  });
}

async function startApiFailover() {
  const api = app.config?.api;
  if (!api?.wudysoftFallback) return;
  bases = [...new Set([api.wudysoft, api.wudysoftFallback].map(v => normalizeBase(v)))];
  attach(axios);
  attach(http.client);
  await pickApiBase();
  setInterval(() => pickApiBase().catch(() => {}), CHECK_MS).unref();
}

export { startApiFailover, pickApiBase };
