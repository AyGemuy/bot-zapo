// Koneksi & auth — mengikuti github.com/v1slvffy/zabun dan github.com/FionyBot/JH-Zapo (auth/*).
// Hanya memakai API & event resmi zapo-js.
import chalk from "chalk";
import qrcode from "qrcode";

const BASE_DELAY_MS = 1_000;
const MAX_DELAY_MS = 30_000;
// Menyambung ulang pada kondisi ini tidak ada gunanya (akun diblokir / sesi dipakai tempat lain).
const FATAL_REASONS = new Set(["stream_error_replaced", "failure_banned", "failure_locked"]);

/**
 * Listener auth. getPhone() mengembalikan nomor bot (angka saja) → pairing code; kosong → QR.
 */
export function setupAuth(client, { getPhone, forceQr = false, customCode = "", onCode = () => {} }) {
  let requesting = false;
  const usePairing = () => !forceQr && Boolean(getPhone());

  async function requestCode() {
    // charset resmi kode pairing: 1-9 & A-Z tanpa I, O, U
    const custom = String(customCode).toUpperCase();
    if (custom && !/^[1-9A-HJ-NP-TV-Z]{8}$/.test(custom))
      console.warn(`[ AUTH ] customCode "${customCode}" tidak valid, memakai kode acak.`);
    const code = /^[1-9A-HJ-NP-TV-Z]{8}$/.test(custom)
      ? await client.auth.requestPairingCode(getPhone(), true, custom)
      : await client.auth.requestPairingCode(getPhone());
    onCode(code, getPhone());
  }

  client.on("auth_qr", async ({ qr, ttlMs }) => {
    if (!usePairing()) {
      console.log(`\n[ AUTH ] Scan QR (berlaku ${Math.round(ttlMs / 1000)} dtk):`);
      console.log(await qrcode.toString(qr, { type: "terminal", small: true }));
      return;
    }
    if (requesting) return;
    requesting = true;
    console.log("[ AUTH ] Menghubungkan ke WhatsApp, meminta pairing code...");
    try {
      await requestCode();
    } catch (err) {
      console.error("[ AUTH ] Gagal meminta pairing code:", err?.message || err);
      requesting = false;
    }
  });

  // diagnosa resmi dari server (berguna bila pairing gagal / perangkat dikeluarkan)
  client.on("auth_passkey_required", () => console.warn("[ AUTH ] Akun meminta PASSKEY dari server."));
  client.on("stanza_error", e => console.warn("[ AUTH ] stanza_error:", JSON.stringify(e)?.slice(0, 400)));
  client.on("stream_failure", e => console.warn("[ AUTH ] stream_failure:", JSON.stringify(e)?.slice(0, 400)));

  client.on("auth_pairing_required", async ({ forceManual }) => {
    if (!forceManual || !usePairing()) return;
    console.log("[ AUTH ] Kode pairing kedaluwarsa, meminta kode baru...");
    try {
      await requestCode();
    } catch (err) {
      console.error("[ AUTH ] Gagal refresh pairing code:", err?.message || err);
    }
  });
}

/**
 * Auto-reconnect exponential backoff pada client yang sama.
 * Mengembalikan { cancel } untuk dipakai saat client diganti (pairing ulang dari dashboard).
 */
export function setupReconnect(client, { onLogout }) {
  let attempt = 0;
  let reconnecting = false;
  let cancelled = false;
  let timer = null;

  function schedule() {
    if (cancelled) return;
    // jitter ±20% agar percobaan ulang tidak serempak
    const delayMs = Math.round(Math.min(MAX_DELAY_MS, BASE_DELAY_MS * 2 ** attempt) * (0.8 + Math.random() * 0.4));
    attempt++;
    console.log(chalk.yellow(`[ KONEKSI ] Reconnect ke-${attempt} dalam ${Math.round(delayMs / 1000)} dtk...`));
    timer = setTimeout(async () => {
      if (cancelled) return;
      reconnecting = false;
      try {
        await client.connect();
      } catch (err) {
        if (cancelled) return;
        console.error("[ KONEKSI ] Gagal menyambung:", err?.message || err);
        if (!reconnecting) {
          reconnecting = true;
          schedule();
        }
      }
    }, delayMs);
  }

  client.on("connection", event => {
    if (cancelled) return;
    if (event.status === "open") {
      attempt = 0;
      reconnecting = false;
      clearTimeout(timer);
      return;
    }
    if (event.status !== "close" || event.reason === "client_disconnected") return;
    if (event.isLogout) return onLogout(event);
    if (FATAL_REASONS.has(event.reason)) {
      console.error(`[ KONEKSI ] Ditutup permanen (${event.reason}). Tidak menyambung ulang.`);
      return;
    }
    console.warn(`[ KONEKSI ] Koneksi terputus (${event.reason ?? "unknown"})`);
    if (!reconnecting) {
      reconnecting = true;
      schedule();
    }
  });

  return {
    retry() {
      if (reconnecting) return;
      reconnecting = true;
      schedule();
    },
    cancel() {
      cancelled = true;
      clearTimeout(timer);
    }
  };
}
