import * as serialize from "@/client/serialize.js";

// Sider grup: data mentah peserta + admin + setelan grup.
//   .getsider                → sider grup tempat perintah dikirim
//   .getsider <link/kode>    → sider grup dari link undangan, tanpa harus ikut bergabung
//   .getsider --admin        → hanya daftar admin
//   .getsider --json         → data mentah (metadata asli) untuk disalin
const angka = jid =>
  serialize.extractNum(jid) ||
  String(jid ?? "")
    .split("@")[0]
    .split(":")[0];
const tanggal = ms => {
  const n = Number(ms);
  if (!n) return "-";
  return new Date(n > 1e12 ? n : n * 1000).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};
const ambilKode = input => {
  const s = String(input ?? "").trim();
  if (!s) return "";
  if (s.includes("chat.whatsapp.com/"))
    return s.split("chat.whatsapp.com/")[1]?.split(/[\s?]/)[0] || "";
  if (/^[0-9A-Za-z]{18,26}$/.test(s)) return s;
  return "";
};
const pangkat = p => (p?.admin === "superadmin" ? "pembuat" : p?.admin ? "admin" : "member");

export default {
  name: "getsider",
  aliases: ["siderinfo", "gcsider", "getsidergc", "infosider"],
  description:
    "Ambil sider grup: daftar peserta, admin, pembuat, dan setelan (bisa dari link undangan tanpa gabung)",
  category: "Group",
  select: true,
  example:
    ".getsider | .getsider https://chat.whatsapp.com/xxxx | .getsider --admin | .getsider --json",
  args: { usage: "getsider [link/kode] [--admin] [--json]" },
  async execute({ sock, ctx, msg, app }) {
    const P = ctx.prefix || ".";
    const { admin: hanyaAdmin, json } = ctx.flags({ admin: false, json: false });
    const masukan = (ctx.args || []).find(a => !String(a).startsWith("-")) || "";
    const kode = ambilKode(masukan);

    // link undangan = data publik grup; tanpa link, harus di dalam grup (atau owner)
    if (!kode && !ctx.isGroup) {
      if (!ctx.isOwner) return ctx.msg("group");
      return ctx.fail(
        `Sertakan link undangan.\n\n_Contoh: ${P}getsider https://chat.whatsapp.com/xxxx_`
      );
    }

    await ctx.react?.("⏳");
    let sider = null;
    let sumber = "grup ini";
    try {
      if (kode) {
        sumber = "link undangan";
        const info = await sock.groupGetInviteInfo(kode);
        if (!info?.id) throw new Error("link undangan tidak valid atau sudah kedaluwarsa");
        sider = {
          id: info.id,
          subject: info.subject,
          desc: info.desc,
          size: info.size,
          owner: info.owner,
          creation: info.creation,
          participants: info.participants ?? []
        };
        // metadata lengkap hanya bisa bila bot ada di grup tersebut
        const detail = await sock.groupMetadata(info.id).catch(() => null);
        if (detail)
          sider = { ...sider, ...detail, size: detail.participants?.length ?? sider.size };
      } else {
        sider = await sock.groupMetadata(ctx.chat || ctx.id);
        if (!sider) throw new Error("metadata grup tidak terbaca");
      }
    } catch (e) {
      await ctx.react?.("❌");
      return ctx.fail(`Gagal mengambil sider: ${e?.message || e}`);
    }

    const peserta = sider.participants ?? [];
    const admin = peserta.filter(p => p.admin);
    const pembuat = peserta.find(p => p.admin === "superadmin") || null;
    const tampil = hanyaAdmin ? admin : peserta;

    if (json) {
      const raw = JSON.stringify(sider, null, 2);
      if (raw.length > 3000)
        return ctx.ok(
          `–  *S I D E R  ( J S O N )*\n\n▸ *Grup* : ${sider.subject || "-"}\n▸ *Peserta* : ${peserta.length}\n▸ *Ukuran data* : ${(raw.length / 1024).toFixed(1)} KB\n\n_Terlalu panjang untuk chat. Pakai ${P}getsider --admin atau minta versi ringkas._`
        );
      return ctx.ok(`\`\`\`json\n${raw}\n\`\`\``);
    }

    const baris = [
      `–  *S I D E R  G R U P*`,
      "",
      `▸ *Nama* : ${sider.subject || "-"}`,
      `▸ *ID* : ${sider.id || ctx.id}`,
      `▸ *Sumber* : ${sumber}`,
      `▸ *Peserta* : ${peserta.length}${sider.size && sider.size !== peserta.length ? ` (ukuran grup ${sider.size})` : ""}`,
      `▸ *Admin* : ${admin.length}`,
      `▸ *Pembuat* : ${pembuat ? `@${angka(pembuat.id || pembuat.jid || pembuat.phoneNumber)}` : "-"}`,
      `▸ *Dibuat* : ${tanggal(sider.creation)}`,
      `▸ *Mode kirim* : ${sider.announce ? "hanya admin" : "semua peserta"}`,
      `▸ *Edit info* : ${sider.restrict ? "hanya admin" : "semua peserta"}`,
      `▸ *Pesan sementara* : ${sider.ephemeralDuration ? `${Math.round(sider.ephemeralDuration / 86400)} hari` : "mati"}`
    ];
    if (sider.desc) baris.push(`▸ *Deskripsi* : ${String(sider.desc).slice(0, 160)}`);
    baris.push("");
    baris.push(
      hanyaAdmin ? `–  *A D M I N* (${admin.length})` : `–  *P E S E R T A* (${tampil.length})`
    );
    baris.push("");
    tampil.slice(0, 60).forEach((p, i) => {
      const n = angka(p.id || p.jid || p.phoneNumber);
      const tanda = p.admin === "superadmin" ? " 👑" : p.admin ? " 🛡️" : "";
      baris.push(`${String(i + 1).padStart(2)}. @${n}${tanda}`);
    });
    if (tampil.length > 60) baris.push(`_…dan ${tampil.length - 60} lainnya_`);
    baris.push("");
    baris.push(
      `_Di chat: ${P}getsider --admin · ${P}getsider --json · ${P}sider (member diam) · ${P}listonline_`
    );

    const mentions = tampil.slice(0, 60).map(p => {
      const raw = serialize.decodeJid(p.id || p.jid || p.phoneNumber || "");
      return raw.endsWith("@lid") && p.phoneNumber
        ? `${String(p.phoneNumber).replaceAll(/\D/g, "")}@s.whatsapp.net`
        : raw;
    });

    const teks = baris.join("\n");
    const tombol = [
      {
        title: "Daftar admin",
        description: `${admin.length} admin di grup ini`,
        id: `${P}getsider --admin`
      },
      { title: "Member diam (sider)", description: "Siapa yang lama tidak chat", id: `${P}sider` },
      { title: "List online", description: "Presence realtime", id: `${P}listonline` },
      { title: "Info grup", description: "Banner + link undangan", id: `${P}groupinfo` },
      { title: "Data mentah (JSON)", description: "Metadata asli grup", id: `${P}getsider --json` }
    ];
    if (typeof ctx.pickList === "function" && !hanyaAdmin)
      return ctx.pickList("Sider grup", tombol, { body: teks, mentions });

    return ctx.send.to(ctx.chat || ctx.id, { text: teks, mentions }, { quoted: msg });
  }
};
