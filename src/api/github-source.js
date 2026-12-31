// Sumber file dari GitHub (raw + mirror CDN). Dipakai .ping (speed.py) dan .sc (info repo)
// supaya bot selalu mengambil berkas ASLI dari repositori, bukan salinan pihak ketiga.
import crypto from "node:crypto";

import axios from "axios";

const UA = "WhatsApp-Bot-Client";
const sha256 = text => crypto.createHash("sha256").update(text).digest("hex");

/** Daftar URL sumber untuk satu berkas: raw GitHub lebih dulu, lalu mirror CDN. */
function mirrorUrls(repo, ref, file) {
  return [
    `https://raw.githubusercontent.com/${repo}/${ref}/${file}`,
    `https://cdn.jsdelivr.net/gh/${repo}@${ref}/${file}`,
    `https://raw.githack.com/${repo}/${ref}/${file}`
  ];
}

async function tryGet(url, timeout) {
  const res = await axios.get(url, {
    responseType: "text",
    timeout,
    maxContentLength: 8e6,
    headers: { "User-Agent": UA, Accept: "text/plain,*/*" },
    transformResponse: [d => d]
  });
  if (res.status !== 200) throw new Error(`HTTP ${res.status}`);
  const text = typeof res.data === "string" ? res.data : String(res.data ?? "");
  if (!text.trim()) throw new Error("isi kosong");
  return text;
}

/**
 * Ambil berkas sumber langsung dari GitHub.
 * @param {object} o
 * @param {string} o.repo  contoh "sivel/speedtest-cli"
 * @param {string} o.file  contoh "speedtest.py"
 * @param {string[]} [o.refs]  cabang/tag yang dicoba berurutan (default main, master)
 * @param {(t:string)=>boolean} [o.validate]  saringan isi berkas
 */
async function fetchSource({ repo, file, refs = ["main", "master"], validate = null, timeout = 20000 } = {}) {
  if (!repo || !file) throw new Error("repo & file wajib");
  const tried = [];
  for (const ref of refs) {
    for (const url of mirrorUrls(repo, ref, file)) {
      try {
        const text = await tryGet(url, timeout);
        if (validate && !validate(text)) {
          tried.push(`${url} (isi tidak cocok)`);
          continue;
        }
        return {
          text,
          url,
          repo,
          ref,
          file,
          bytes: Buffer.byteLength(text),
          sha256: sha256(text),
          source: new URL(url).hostname
        };
      } catch (e) {
        tried.push(`${url} (${e?.message || e})`);
      }
    }
  }
  const err = new Error(`Gagal mengambil ${repo}/${file} dari GitHub`);
  err.tried = tried;
  throw err;
}

export { fetchSource, mirrorUrls, sha256 };
export default fetchSource;
