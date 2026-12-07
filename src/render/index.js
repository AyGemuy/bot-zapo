// Render HTML → gambar (satu implementasi untuk semua plugin game/rpg/maker).
// Menambahkan viewport + auto-fit agar konten tidak melebar/keluar layar, membatasi render serentak, dan memakai satu axios keep-alive.

import https from "node:https";

import axios from "axios";

import { app } from "@/core/state.js";
import { apiBase } from "./api-base.js";

const agent = new https.Agent({ keepAlive: true, maxSockets: 6 });
// v5 sebagai tebakan awal tercepat; sisanya v1..v26 hanya dipakai sebagai fallback/hasil pengukuran.
const VERSIONS = [
  "v5",
  ...Array.from({ length: 26 }, (_, i) => "v" + (i + 1)).filter(v => v !== "v5")
];
const BASE_CSS =
  "*,*::before,*::after{box-sizing:border-box}html,body{margin:0;max-width:100vw;overflow-x:hidden;-webkit-font-smoothing:antialiased}img,canvas,svg,video{max-width:100%;height:auto}";
// Bila konten lebih lebar dari layar, kecilkan proporsional (zoom) — mencegah teks/tabel terpotong.
const FIT_JS =
  "(function(){function f(){var b=document.body,w=window.innerWidth,s=Math.max(b.scrollWidth,document.documentElement.scrollWidth);if(s>w+2){b.style.zoom=(w/s).toFixed(4);}}if(document.readyState==='complete')f();else addEventListener('load',f);setTimeout(f,150);})();";

function fitHtml(html = "") {
  let h = String(html);
  if (h.includes("data-wd-fit")) return h;
  const head = `<meta name="viewport" content="width=device-width,initial-scale=1"><style data-wd-fit>${BASE_CSS}</style>`;
  const tail = `<script>${FIT_JS}</script>`;
  h = /<head[^>]*>/i.test(h)
    ? h.replace(/<head[^>]*>/i, m => m + head)
    : /<html[^>]*>/i.test(h)
      ? h.replace(/<html[^>]*>/i, m => m + `<head>${head}</head>`)
      : head + h;
  return /<\/body>/i.test(h) ? h.replace(/<\/body>/i, tail + "</body>") : h + tail;
}

// Antrean sederhana: maksimal 2 render serentak supaya RAM/CPU tidak melonjak saat banyak pemain.
let active = 0;
const waiters = [];
function acquire() {
  return active < 2 ? (active++, Promise.resolve()) : new Promise(r => waiters.push(r));
}
function release() {
  const n = waiters.shift();
  n ? n() : active--;
}

// ───────── Pemilih engine tercepat (adaptif) ─────────
// Tiap versi endpoint (v1..v26) dicatat latensinya (EMA). Render memakai versi yang paling cepat dulu;
// versi yang gagal beruntun di-"cooldown" (dicoba paling akhir) tapi tidak pernah dibuang total,
// sehingga fallback tetap menjangkau semua versi dan tidak ada render yang eror selama ada satu versi hidup.
const stats = new Map(); // ver -> { ema, ok, fail, streak, failAt }
function prior(ver) {
  return 6000 + Math.max(0, VERSIONS.indexOf(ver)) * 100;
} // sebelum ada data: urutan bawaan (v5 dulu)
function cooling(st) {
  return (
    !!st && st.streak >= 2 && Date.now() - st.failAt < Math.min(3e4 * 2 ** (st.streak - 2), 6e5)
  );
}

function record(ver, ms, success) {
  const st = stats.get(ver) || { ema: null, ok: 0, fail: 0, streak: 0, failAt: 0 };
  if (success) {
    st.ema = st.ema == null ? ms : st.ema * 0.7 + ms * 0.3;
    st.ok++;
    st.streak = 0;
  } else {
    st.fail++;
    st.streak++;
    st.failAt = Date.now();
  }
  stats.set(ver, st);
}

/** Urutan versi dari tercepat → paling lambat/bermasalah. `first` (opsional) dipaksa jadi yang pertama. */
function rankVersions(first = null) {
  function score(v) {
    const st = stats.get(v);
    return st?.ema != null ? st.ema + st.streak * 3000 : prior(v) + (st?.streak || 0) * 3000;
  }
  const ok = VERSIONS.filter(v => !cooling(stats.get(v))).sort((a, b) => score(a) - score(b));
  const bad = VERSIONS.filter(v => cooling(stats.get(v))).sort((a, b) => score(a) - score(b));
  const order = [...ok, ...bad];
  if (first && order.includes(first)) (order.splice(order.indexOf(first), 1), order.unshift(first));
  return order;
}

function getRenderStats() {
  return Object.fromEntries(
    [...stats].map(([v, s]) => [
      v,
      { ...s, ema: s.ema == null ? null : Math.round(s.ema), cooling: cooling(s) }
    ])
  );
}

function html2imgBase() {
  return apiBase() + "/api/tools/html2img/";
}

// Endpoint bisa membalas redirect (301/302/307/308 — mis. normalisasi trailing-slash Next.js/Netlify atau pindah domain).
// Diikuti manual: metode + body POST dipertahankan, dan tujuan akhir DIINGAT agar permintaan berikutnya langsung ke sana
// (tanpa lompatan redirect tiap render). Tujuan yang gagal dilupakan lagi supaya tidak mengunci alamat basi.
const learned = new Map(); // url awal → { to, at }
const LEARN_TTL = 6e5;
async function postFollow(url, payload, opt, maxHops = 5) {
  const L = learned.get(url);
  let cur = L && Date.now() - L.at < LEARN_TTL ? L.to : url;
  try {
    for (let hop = 0; hop <= maxHops; hop++) {
      const res = await axios.post(cur, payload, {
        ...opt,
        maxRedirects: 0,
        validateStatus(s) {
          return s >= 200 && s < 400;
        }
      });
      if (res.status < 300) return res;
      const loc = res.headers?.location;
      if (!loc) throw new Error(`redirect ${res.status} tanpa header Location`);
      cur = new URL(loc, cur).href; // Location boleh relatif
      learned.set(url, { to: cur, at: Date.now() });
    }
    throw new Error(`terlalu banyak redirect (→ ${cur})`);
  } catch (e) {
    if (L) learned.delete(url);
    if (e?.response?.status >= 300 && e.response.status < 400)
      e.message = `redirect ${e.response.status} → ${e.response.headers?.location || "?"}`;
    throw e;
  }
}
function getRedirectCache() {
  return Object.fromEntries([...learned].map(([k, v]) => [k, v.to]));
}

function pickUrl(d) {
  return (
    d?.url ||
    d?.result?.url ||
    (typeof d?.result === "string" ? d.result : null) ||
    d?.image ||
    (typeof d === "string" ? d : null)
  );
}

function errText(e) {
  return (
    e?.response?.data?.message ||
    e?.response?.data?.error ||
    (typeof e?.response?.data === "string" ? e.response.data.slice(0, 200) : null) ||
    e?.message ||
    "gagal"
  );
}

/**
 * Kirim payload ke endpoint html2img: versi tercepat dulu, bila lambat (hedge) atau gagal langsung
 * coba versi berikutnya (maks. `maxParallel` berjalan bersamaan; pemenang pertama dipakai, sisanya dibatalkan).
 * @returns {{url, ver, ms, error}} — url null bila semua versi gagal / melewati `deadline`.
 */
function renderViaApi(
  payload,
  { first = null, timeout = 15e3, deadline = 4e4, maxParallel = 3 } = {}
) {
  const base = html2imgBase();
  const order = rankVersions(first);
  const t0 = Date.now();
  const inflight = new Map(); // ver -> { ctl, t }
  let idx = 0;
  let lastErr = "";
  return new Promise(resolve => {
    let done = false;
    let hedge = null;
    let dl = null;
    function finish(res) {
      if (done) return;
      done = true;
      clearTimeout(hedge);
      clearTimeout(dl);
      const now = Date.now();
      for (const [v, x] of inflight) {
        if (v !== res.ver) record(v, now - x.t, false); // kalah cepat / dibatalkan → dianggap lambat
        x.ctl.abort();
      }
      resolve({ url: null, ver: null, ms: 0, error: lastErr, ...res });
    }
    function hedgeMs(ver) {
      const e = stats.get(ver)?.ema;
      return Math.min(7e3, Math.max(2500, e != null ? e * 1.6 : 4500));
    }
    function launch() {
      if (done) return;
      const remaining = deadline - (Date.now() - t0);
      if (idx >= order.length || remaining < 800) {
        if (!inflight.size) finish({ error: lastErr || "Semua versi gagal" });
        return;
      }
      const ver = order[idx++];
      const ctl = new AbortController();
      const t = Date.now();
      inflight.set(ver, { ctl, t });
      postFollow(base + "v" + ver.slice(1), payload, {
        headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
        timeout: Math.min(timeout, remaining),
        httpsAgent: agent,
        signal: ctl.signal
      })
        .then(res => {
          const url = pickUrl(res.data);
          if (!url || typeof url !== "string" || !/^https?:\/\//i.test(url))
            throw new Error("respons tanpa url");
          if (done) return;
          const ms = Date.now() - t;
          record(ver, ms, true);
          inflight.delete(ver);
          finish({ url, ver, ms });
        })
        .catch(e => {
          if (done) return;
          record(ver, Date.now() - t, false);
          inflight.delete(ver);
          lastErr = errText(e);
          launch(); // gagal → langsung versi berikutnya
        });
      clearTimeout(hedge);
      if (inflight.size < maxParallel) hedge = setTimeout(launch, hedgeMs(ver));
    }
    dl = setTimeout(() => finish({ error: lastErr || "Render melewati batas waktu" }), deadline);
    launch();
  });
}

async function renderHtml(
  html,
  { fullPage = true, quality = 100, fit = true, timeout = 15e3, wantBuffer = true, extra = {} } = {}
) {
  const payload = { html: fit ? fitHtml(html) : html, fullPage, quality, ...extra };
  await acquire();
  try {
    const { url } = await renderViaApi(payload, { timeout });
    if (!url) return { url: null, buffer: null };
    let buffer = null;
    if (wantBuffer)
      for (let i = 0; i < 2 && !buffer; i++)
        try {
          buffer = Buffer.from(
            (
              await axios.get(url, {
                responseType: "arraybuffer",
                timeout: 12e3,
                httpsAgent: agent
              })
            ).data
          );
        } catch {}
    return { url, buffer };
  } finally {
    release();
  }
}
export default renderHtml;

export { fitHtml, rankVersions, getRenderStats, getRedirectCache, renderViaApi, renderHtml };
