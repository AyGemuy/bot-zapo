import http from "@/core/http.js";
import { apiBase } from "@/render/api-base.js";
import { saveDB } from "@/helper/utils/util.js";

// Pengingat sholat: SATU pesan per chat per waktu sholat. Tidak ada pengulangan/hitung mundur.
//   .jadwalsholat            lihat jadwal
//   .jadwalsholat off | on   matikan / nyalakan pengingat di chat ini (grup: admin)
const TZ = "Asia/Makassar";
const RETRY_MS = 10 * 60e3;
const FALLBACK = { Subuh: "04:39", Dzuhur: "11:54", Ashar: "14:56", Maghrib: "17:58", Isya: "19:06" }; // Makassar
const cache = new Map(); // "kota|tanggal" -> { list, until }

function store() {
  app.db ||= {};
  const s = (app.db.sholat ||= {});
  s.settings ||= { city: "Makassar" };
  s.sentLocks ||= {};
  s.chats ||= {};
  delete s.activeReminder; // sisa versi lama (penyebab spam 5 detik)
  return s;
}

function clock() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date())
      .map(x => [x.type, x.value])
  );
  return { today: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

function to24(t = "") {
  const m = String(t).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return "";
  let h = Number(m[1]);
  if (/pm/i.test(m[3] ?? "") && h < 12) h += 12;
  if (/am/i.test(m[3] ?? "") && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}

/** tombol pengingat: lihat jadwal, nyala/mati, dan menu */
function prayerButtons(p, enabled) {
  const reply = (display_text, id) => ({ name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text, id }) });
  return [
    reply("🕌 Jadwal Hari Ini", `${p}jadwalsholat`),
    enabled ? reply("🔕 Matikan Pengingat", `${p}jadwalsholat off`) : reply("🔔 Nyalakan Pengingat", `${p}jadwalsholat on`),
    reply("📋 Menu", `${p}menu`)
  ];
}

async function sendPrayer(ctx, body, enabled) {
  const p = ctx.prefix || ".";
  try {
    const sent = await ctx.sendCta(body, app.config?.footer || app.config?.name || "", prayerButtons(p, enabled), { quoted: null, buttonType: "type" });
    if (sent) return sent;
  } catch {}
  return ctx.reply(`${body}\n\n_Atur pengingat: ${p}jadwalsholat on/off_`);
}

async function getSchedule(city) {
  const key = `${city.toLowerCase()}|${clock().today}`;
  const hit = cache.get(key);
  if (hit && Date.now() < hit.until) return hit.list;
  let list = null;
  try {
    const data = (await http.request({ url: `${apiBase()}/api/info/jadwal-sholat/v3`, params: { city }, timeout: 8e3 })).data;
    const pt = data?.prayerTimes;
    if (pt) list = { Subuh: to24(pt.fajr), Dzuhur: to24(pt.dhuhr), Ashar: to24(pt.asr), Maghrib: to24(pt.maghrib), Isya: to24(pt.isha) };
  } catch {}
  // gagal: jadwal cadangan hanya untuk Makassar, lalu dicoba lagi nanti
  const ok = Boolean(list);
  list ||= city.toLowerCase() === "makassar" ? FALLBACK : {};
  cache.set(key, { list, until: ok ? Infinity : Date.now() + RETRY_MS });
  return list;
}

export default {
  name: "autoshlat",
  aliases: ["sholatime", "jadwalsholat"],
  description: "Jadwal sholat + pengingat sekali per waktu (.jadwalsholat on/off)",
  category: "Auto",
  async before({ ctx }) {
    if (!ctx || ctx.fromMe || ctx.isBot) return;
    const chat = ctx.id ?? ctx.chat;
    const s = store();
    if (s.chats[chat]?.enabled === false) return;
    const city = s.chats[chat]?.city || s.settings.city;
    try {
      const schedule = await getSchedule(city);
      const { today, time } = clock();
      const waktu = Object.keys(schedule).find(k => schedule[k] === time);
      if (!waktu) return;
      const lock = `${today}_${waktu}_${chat}`;
      if (s.sentLocks[lock]) return;
      // kunci dipasang SEBELUM mengirim, dan kunci hari lain dibuang
      for (const k of Object.keys(s.sentLocks)) if (!k.startsWith(today)) delete s.sentLocks[k];
      s.sentLocks[lock] = true;
      saveDB();
      await sendPrayer(
        ctx,
        `–  *Waktu Sholat ${waktu}*\n\nSudah masuk waktu *${waktu}* untuk ${city} dan sekitarnya.\n\n┌  ◦  *Pukul* : ${time} WITA\n└  ◦  *Wilayah* : ${city}`,
        true
      );
    } catch {}
  },
  async execute({ ctx, isOwner }) {
    const chat = ctx.id ?? ctx.chat;
    const s = store();
    const arg = String(ctx.args?.[0] ?? "").toLowerCase().replace(/^--/, "");
    if (arg === "on" || arg === "off") {
      if (ctx.isGroup && !ctx.isAdmin && !isOwner && !ctx.isOwner) return ctx.msg("admin");
      (s.chats[chat] ||= {}).enabled = arg === "on";
      saveDB();
      return sendPrayer(ctx, `✅ Pengingat sholat di chat ini: *${arg === "on" ? "aktif" : "nonaktif"}*.`, arg === "on");
    }
    const city = s.chats[chat]?.city || s.settings.city;
    const rows = Object.entries(await getSchedule(city));
    if (!rows.length) return ctx.fail(`Jadwal sholat ${city} belum bisa diambil. Coba lagi nanti.`);
    const enabled = s.chats[chat]?.enabled !== false;
    return sendPrayer(
      ctx,
      `–  *Jadwal Sholat*\n\nWilayah : *${city}*\n\n` +
        rows.map(([w, j], i) => `${i === 0 ? "┌" : i === rows.length - 1 ? "└" : "│"}  ◦  *${w}* : ${j} WITA`).join("\n") +
        `\n\nPengingat : *${enabled ? "aktif" : "nonaktif"}*`,
      enabled
    );
  }
};
