// Ambil data video YouTube. Versi dipilih dari hasil tes API (31 Des 2026): save-tube/v3 berhasil; cadangan save-tube/v1.
import axios from "axios";

const base = () => `${globalThis.app.config?.api?.wudysoft}/api/download/save-tube`;
const num = q => Number(String(q ?? "").replace(/\D+/g, "")) || 0;
// link googlevideo sering terkunci ke IP server → dicoba paling akhir
const order = list => [...list].sort((a, b) => Number(/googlevideo\.com/.test(a.url)) - Number(/googlevideo\.com/.test(b.url)));
const pick = list => order((list ?? []).filter(x => /^https?:\/\//.test(x?.url ?? "")).map(x => ({ url: x.url, q: num(x.quality ?? x.height) })));

export function parseYoutube(data) {
  const r = data?.result ?? data?.data;
  if (!r || typeof r !== "object") return null;
  const videos = pick(r.video ?? r.availableFormats);
  const audios = pick(r.audio);
  if (!videos.length && !audios.length) return null;
  return { title: r.title || "YouTube", duration: r.duration || "-", thumbnail: r.thumbnail || null, videos, audios };
}

export async function getYoutube(url) {
  let why = "";
  for (const v of ["v3", "v1"]) {
    try {
      const { data } = await axios.get(`${base()}/${v}`, { params: { url, action: "download" }, timeout: 60e3 });
      const out = parseYoutube(data);
      if (out) return out;
      why = String(data?.message ?? data?.error ?? "");
    } catch (e) {
      why = e.response?.data?.error ?? e.message;
    }
  }
  throw new Error(why && !/</.test(why) ? String(why).slice(0, 200) : "Server tidak memberi link unduhan");
}

/** Link yang benar-benar bisa dibuka, urut dari kualitas yang diminta (atau terdekat di bawahnya). */
export async function firstAlive(list, quality = 0) {
  const sorted = quality
    ? [...list].sort((a, b) => Number(a.q > quality) - Number(b.q > quality) || Math.abs(a.q - quality) - Math.abs(b.q - quality))
    : list;
  for (const item of sorted.slice(0, 5)) {
    try {
      const r = await axios.get(item.url, { headers: { Range: "bytes=0-1" }, responseType: "stream", timeout: 20e3 });
      r.data.destroy();
      if (r.status < 300 && r.status !== 204) return item;
    } catch {}
  }
  throw new Error("Semua link unduhan tidak bisa dibuka");
}
