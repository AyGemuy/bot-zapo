// Klien HTTP berbasis axios: class biasa (tanpa static / #private), semua method async + try/catch,
// error dinormalisasi jadi HttpError { status, data, url } supaya pemanggil tak perlu membongkar AxiosError.
import axios from "axios";

// JANGAN memuat "whatsapp"/"telegrambot"/dll: server API menganggapnya crawler preview dan membalas HTML
const UA = "Mozilla/5.0 (compatible; ZapoClient/1.0)";

export class HttpError extends Error {
  constructor(message, { status = 0, data = null, url = "", cause } = {}) {
    super(message, { cause });
    this.name = "HttpError";
    this.status = status;
    this.data = data;
    this.url = url;
  }
}

export class Http {
  constructor({ baseURL, timeout = 20000, headers = {}, retries = 1 } = {}) {
    this.retries = retries;
    this.client = axios.create({
      baseURL,
      timeout,
      headers: { "User-Agent": UA, ...headers },
      maxRedirects: 5,
      validateStatus: s => s >= 200 && s < 300
    });
  }

  /** Request umum → response axios penuh. Retry otomatis untuk error jaringan / 408 / 429 / 5xx. */
  async request(config) {
    let last;
    const { retries = this.retries, ...req } = config; // retries per-request (set 0 untuk POST non-idempoten)
    for (let i = 0; i <= retries; i++) {
      try {
        return await this.client.request(req);
      } catch (e) {
        last = this.normalize(e, config);
        if (!this.transient(last) || i === retries) break;
        await new Promise(r => setTimeout(r, 400 * 2 ** i));
      }
    }
    throw last;
  }

  async get(url, config = {}) {
    try {
      return (await this.request({ ...config, url, method: "GET" })).data;
    } catch (e) {
      throw this.normalize(e, { url });
    }
  }

  async post(url, data, config = {}) {
    try {
      return (await this.request({ ...config, url, data, method: "POST" })).data;
    } catch (e) {
      throw this.normalize(e, { url });
    }
  }

  async put(url, data, config = {}) {
    try {
      return (await this.request({ ...config, url, data, method: "PUT" })).data;
    } catch (e) {
      throw this.normalize(e, { url });
    }
  }

  async delete(url, config = {}) {
    try {
      return (await this.request({ ...config, url, method: "DELETE" })).data;
    } catch (e) {
      throw this.normalize(e, { url });
    }
  }

  /** Unduh sebagai Buffer. */
  async buffer(url, config = {}) {
    try {
      const res = await this.request({
        ...config,
        url,
        method: "GET",
        responseType: "arraybuffer"
      });
      return Buffer.from(res.data);
    } catch (e) {
      throw this.normalize(e, { url });
    }
  }

  /** Tidak pernah melempar: [data, error]. */
  async safe(fn) {
    try {
      return [await fn(this), null];
    } catch (e) {
      return [null, this.normalize(e, {})];
    }
  }

  transient(e) {
    const s = e?.status ?? 0;
    if (s) return s === 408 || s === 425 || s === 429 || s >= 500;
    return /ECONNRESET|ETIMEDOUT|ECONNABORTED|ECONNREFUSED|EAI_AGAIN|ENOTFOUND|socket hang up/i.test(
      `${e?.cause?.code ?? ""} ${e?.message ?? ""}`
    );
  }

  normalize(e, config = {}) {
    if (e instanceof HttpError) return e;
    const status = e?.response?.status ?? 0;
    const url = config?.url ?? e?.config?.url ?? "";
    let data = e?.response?.data ?? null;
    if (
      data &&
      typeof data === "object" &&
      (Buffer.isBuffer(data) || data instanceof ArrayBuffer)
    ) {
      // responseType "arraybuffer": coba decode badan error (JSON/teks) supaya pesan dari server terbaca
      const raw = Buffer.from(data).toString("utf8");
      try {
        data = JSON.parse(raw);
      } catch {
        data = raw.length < 2000 && !raw.includes("\u0000") ? raw : null;
      }
    }
    const detail =
      typeof data === "string" ? data.slice(0, 200) : (data?.message ?? data?.error ?? "");
    const msg = status
      ? `HTTP ${status}${detail ? `: ${detail}` : ""}`
      : (e?.message ?? "request gagal");
    return new HttpError(msg, { status, data, url, cause: e });
  }
}

export const http = new Http();
export default http;
