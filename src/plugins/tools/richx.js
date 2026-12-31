// Galeri primitive rich tambahan (porting RennZSync/baileys). Dikirim lewat jalur yang sama dengan .ping/.sc.
import os from "node:os";

import { AIRich } from "@/client/msg-builder.js";
import * as S from "@/client/rich-sections.js";

const IMG = "https://picsum.photos/seed/zapo/600/600";
const WEB = "https://github.com/v1slvffy/zabun";
const mb = n => `${Math.round(n / 1048576)} MB`;

// data contoh; angka bot (uptime, RAM) diambil saat perintah dijalankan
function catalog(name) {
  const up = Math.floor(process.uptime());
  const uptime = `${Math.floor(up / 3600)}j ${Math.floor((up % 3600) / 60)}m ${up % 60}d`;
  const ram = mb(process.memoryUsage().rss);
  const used = Math.round((1 - os.freemem() / os.totalmem()) * 100);
  return {
    status: ["Status proses", () => S.progressSection(`${name} aktif ${uptime} · RAM ${ram}`), `${name} aktif ${uptime}, RAM ${ram}`],
    thinking: ["Status berpikir", () => S.thinkingSection("Memproses permintaan…"), "Memproses permintaan…"],
    task: ["Tugas", () => S.taskSection({ taskId: "1", title: "Server", subtitle: `Memori terpakai ${used}%`, status: "RUNNING" }), `Memori terpakai ${used}%`],
    entitas: ["Kartu entitas", () => S.compactEntitySection({ title: name, subtitle: `Aktif ${uptime}`, image: IMG, entityUrl: WEB }), name],
    aksi: ["Daftar aksi", () => S.actionListSection([S.actionListRow({ title: "Repo", subtitle: "Buka GitHub", url: WEB })]), WEB],
    komentar: ["Komentar", () => S.commentSection({ text: `Uptime ${uptime}`, actorName: name, likes: 1, replies: 0 }), `Uptime ${uptime}`],
    pengingat: ["Pengingat", () => S.reminderSection({ reminderId: "r1", title: "Cek bot", triggerTime: Math.floor(Date.now() / 1000) + 3600 }), "Pengingat: cek bot"],
    kuis: ["Kuis", () => S.quizSection({ title: "Kuis", subject: "Umum", questions: [{ question: "2 + 3 = ?", options: ["4", "5"], correctIndices: [1] }] }), "2 + 3 = ?"],
    banding: ["Tabel banding", () => S.fusedComparisonSection({ columns: [{ title: "Free" }, { title: "Premium" }], rows: [{ label: "Limit", cells: ["20", "∞"] }] }), "Free 20 / Premium ∞"],
    peta: ["Peta", () => S.mapSection({ items: [S.placeItem({ id: 1, name: "Makassar", latitude: -5.1477, longitude: 119.4327 })] }), "Makassar"],
    olahraga: ["Skor", () => S.sportsSection({ gameId: "g1", league: "WORLD_CUP", status: "FINAL", homeTeam: { name: "Tim A", abbreviation: "A" }, awayTeam: { name: "Tim B", abbreviation: "B" }, homeScore: 2, awayScore: 1 }), "Tim A 2 - 1 Tim B"],
    video: ["Video", () => S.videoSection({ postId: "v1", title: "Video", url: WEB, thumbnailUrl: IMG, creator: name }), WEB],
    file: ["Berkas", () => S.fileLinkSection(WEB, { title: "Source", fileExtension: "html" }), WEB],
    planner: ["Langkah pencarian", () => S.searchPlannerSection({ steps: [S.plannerStep({ title: "Cari", status: "COMPLETED" }), S.plannerStep({ title: "Susun", status: "IN_PROGRESS" })] }), "Cari → Susun"],
    nalar: ["Rantai berpikir", () => S.chainOfThoughtSection({ header: "Analisis", subtitle: "1 langkah", text: "Membaca permintaan." }), "Analisis"],
    saran: ["Saran lanjutan", () => S.chainingSuggestionSection({ promptText: ".menu", title: "Buka menu" }), ".menu"],
    sumber: ["Sumber", () => S.contextualSourcesSection([{ url: WEB, title: "GitHub" }]), WEB],
    grup: ["Grup tombol", () => S.actionGroupSection({ groupId: "g", buttons: [{ actionId: "1", label: "Repo", deeplinkUrl: WEB }] }), WEB],
    kalender: ["Kalender", () => S.calendarWidgetSection({ title: "Jadwal", sections: [{ date: new Date().toISOString().slice(0, 10), events: [] }] }), "Jadwal"],
    footer: ["Tombol footer", () => S.footerActionSection("COPY_LINK", { buttonText: "Salin link", url: WEB }), WEB]
  };
}

export default {
  name: "richx",
  aliases: ["richplus", "richtype"],
  description: "Coba tipe rich tambahan (status, kuis, peta, skor, tugas, dan lain-lain)",
  category: "Tools",
  select: true,
  example: ".richx --tipe status",
  async execute({ sock, ctx, msg, app }) {
    const name = app.config?.name || "bot-zapo";
    const list = catalog(name);
    const m = /--(?:tipe|type)[=\s]+(\S+)/i.exec(ctx.query ?? "");
    const key = (m?.[1] ?? ctx.args?.[0] ?? "").toLowerCase();
    if (!Object.hasOwn(list, key)) {
      const p = ctx.prefix || ".";
      return ctx.pickList(
        "Rich tambahan",
        Object.entries(list).map(([id, [label]]) => ({ title: label, id: `${p}richx --tipe ${id}` })),
        { body: "Pilih tipe rich. Tampil atau tidaknya tiap tipe bergantung pada versi WhatsApp.", button: "Pilih tipe" }
      );
    }
    const [label, make, fallback] = list[key];
    await new AIRich(sock).addText(`*${label}*`).addPrimitive(make(), fallback).send(ctx.chat, { quoted: msg });
  }
};
