import * as serialize from "@/client/serialize.js";
import { app } from "@/core/state.js";

// Daftar member yang online — realtime:
//   1. berlangganan presence ke semua peserta (dibatasi sekali per 15 detik per grup),
//   2. menunggu jawaban presence dengan keluar lebih awal begitu semua peserta menjawab
//      (bukan menunggu durasi penuh seperti versi lama),
//   3. membaca presence dari cache listener + sock.store.presences dengan batas segar 45 detik,
//   4. status "mengetik"/"merekam" ikut ditampilkan, dan `--semua` menampilkan semua member.

const SEGAR_MS = 45_000;
const LANGGANAN_MS = 15_000;
const TUNGGU_MS = 4_000;

const angka = jid =>
  serialize.extractNum(jid) ||
  String(jid ?? "")
    .split("@")[0]
    .split(":")[0];

/** Presence terbaru untuk satu jid dari cache listener maupun store socket. */
function presence(sock, jid, alt = []) {
  const cache = app.caches?.presence;
  const store = sock?.store?.presences || {};
  for (const j of [jid, ...alt]) {
    if (!j) continue;
    const n = angka(j);
    const hit =
      cache?.get?.(j) ||
      (n ? cache?.get?.(n) : null) ||
      store[j] ||
      store[serialize.decodeJid(j)] ||
      (n ? store[`${n}@s.whatsapp.net`] : null);
    if (hit) {
      const status = hit.lastKnownPresence || hit.presence || null;
      const at = Number(hit.timestamp || hit.lastSeen || 0);
      if (status) return { status, at };
    }
  }
  return null;
}

const hidup = st => ["available", "composing", "recording"].includes(st);
const label = st => (st === "composing" ? "mengetik" : st === "recording" ? "merekam" : "online");

/** Pasangan jid tampil + jid phone untuk satu peserta. */
async function pasangan(sock, p, participants) {
  const raw = serialize.decodeJid(p.id || p.jid || p.phoneNumber || "");
  let phone = raw;
  if (raw.endsWith("@lid")) {
    const num = p.phoneNumber ? String(p.phoneNumber).replaceAll(/\D/g, "") : "";
    phone =
      num.length >= 6
        ? `${num}@s.whatsapp.net`
        : await serialize.lidToPn(raw, sock, null, participants);
    if (phone.endsWith("@lid") && typeof serialize.resolveLid === "function") {
      const pro = await serialize.resolveLid(sock, phone).catch(() => null);
      if (pro?.jid) phone = pro.jid;
    }
    if (phone.endsWith("@lid")) {
      const n = angka(phone);
      if (n) phone = `${n}@s.whatsapp.net`;
    }
  }
  return {
    raw,
    phone,
    tampil: phone.endsWith("@lid") ? raw : phone,
    admin: Boolean(p.admin || p.isAdmin)
  };
}

export default {
  name: "listonline",
  aliases: ["onlinelist", "whosonline", "online", "here", "siapaonline"],
  description:
    "Daftar member grup yang online saat ini (presence realtime, keluar lebih awal bila semua menjawab)",
  category: "Group",
  group: true,
  example: ".listonline | .listonline --semua | .listonline --tunggu 6",
  args: { usage: "listonline [--semua] [--tunggu 4]" },
  async execute({ sock, ctx, msg }) {
    if (!ctx.isGroup && !ctx.id?.endsWith("@g.us")) return ctx.msg("group");
    const { semua, tunggu } = ctx.flags({ semua: false, tunggu: 4 });
    const batasMs = Math.min(10, Math.max(1, Number(tunggu) || 4)) * 1000;
    const chat = ctx.chat || ctx.id;

    await ctx.react?.("⏳");
    const meta = await sock.groupMetadata(chat).catch(() => null);
    const participants = meta?.participants ?? ctx.participants ?? [];
    if (!participants.length) {
      await ctx.react?.("❌");
      return ctx.fail("Gagal memuat anggota grup.");
    }

    // 1) berlangganan presence (dibatasi agar tidak membanjiri server saat perintah dipakai berulang)
    const daftar = [];
    for (const p of participants) daftar.push(await pasangan(sock, p, participants));
    const kunciLangganan = `online:${chat}`;
    app.caches.subscribeAt ||= new Map();
    const terakhir = app.caches.subscribeAt.get(kunciLangganan) || 0;
    const perluLangganan = Date.now() - terakhir > LANGGANAN_MS;
    if (perluLangganan) {
      app.caches.subscribeAt.set(kunciLangganan, Date.now());
      await Promise.all(
        daftar.flatMap(d => [
          sock.presenceSubscribe(d.raw).catch(() => null),
          sock.presenceSubscribe(d.phone).catch(() => null)
        ])
      );
    }

    // 2) tunggu presence masuk, keluar lebih awal bila semua peserta sudah menjawab
    const mulai = Date.now();
    const cek = () => daftar.filter(d => presence(sock, d.raw, [d.phone])).length;
    let terjawab = cek();
    while (Date.now() - mulai < batasMs && terjawab < daftar.length) {
      await new Promise(r => setTimeout(r, 250));
      const n = cek();
      if (n === terjawab && Date.now() - mulai > 1200) {
        // tidak ada tambahan dalam 1,2 detik terakhir → cukup, jangan tunggu penuh
        if (n > 0) break;
      }
      terjawab = n;
    }

    // 3) susun hasil
    const now = Date.now();
    const online = [];
    const semuaBaris = [];
    for (const d of daftar) {
      const pr = presence(sock, d.raw, [d.phone]);
      const segar = pr && now - (pr.at || 0) <= SEGAR_MS;
      const aktif = Boolean(pr && segar && hidup(pr.status));
      const n = angka(d.tampil);
      semuaBaris.push({ ...d, n, status: aktif ? label(pr.status) : "offline", aktif });
      if (aktif) online.push({ ...d, n, status: label(pr.status) });
    }
    online.sort(
      (a, b) => (b.status === "mengetik") - (a.status === "mengetik") || a.n.localeCompare(b.n)
    );

    await ctx.react?.("✅");
    const baris = [
      `–  *L I S T  O N L I N E*`,
      "",
      `▸ *Grup* : ${meta?.subject || ctx.groupName || chat.split("@")[0]}`,
      `▸ *Total member* : ${participants.length}`,
      `▸ *Online sekarang* : ${online.length}`,
      `▸ *Menjawab presence* : ${terjawab}/${daftar.length}`,
      ""
    ];
    if (online.length) {
      baris.push(`–  *S E D A N G  O N L I N E*`, "");
      online.slice(0, 60).forEach((o, i) => {
        baris.push(`${String(i + 1).padStart(2)}. @${o.n}${o.admin ? " 👑" : ""} _(${o.status})_`);
      });
      if (online.length > 60) baris.push(`_…dan ${online.length - 60} lainnya_`);
    } else {
      baris.push(`_Belum ada yang terdeteksi online._`);
      baris.push(
        `_WhatsApp hanya menyiarkan presence untuk kontak tersimpan atau yang sedang aktif. Coba lagi atau pakai --tunggu 6._`
      );
    }
    if (semua) {
      const offline = semuaBaris.filter(b => !b.aktif);
      baris.push("", `–  *T I D A K  O N L I N E* (${offline.length})`, "");
      offline.slice(0, 80).forEach(b => baris.push(`▸ @${b.n}${b.admin ? " 👑" : ""}`));
      if (offline.length > 80) baris.push(`_…dan ${offline.length - 80} lainnya_`);
    }
    baris.push(
      "",
      `_Diperiksa ${((Date.now() - mulai) / 1000).toFixed(1)} detik · data presence segar < ${SEGAR_MS / 1000} detik._`
    );

    const mentions = [
      ...new Set([...online.map(o => o.tampil), ...(semua ? semuaBaris.map(b => b.tampil) : [])])
    ];
    return ctx.send.to(
      chat,
      {
        text: baris.join("\n"),
        mentions,
        contextInfo: { ...(app.config?.utils?.contextInfo || {}), mentionedJid: mentions }
      },
      { quoted: msg }
    );
  }
};
