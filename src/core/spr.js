// sPR (Private Relay).
//
// Sudah dicek langsung di tipe zapo-js 1.12 (client/types.d.ts, message/types.d.ts): `client.message.send()`
// selalu fanout ke SEMUA device yang di-cache untuk tiap anggota grup, dan satu-satunya escape hatch
// (`customNodes`) hanya MENAMBAH child node ke stanza <message> — tidak bisa mengganti daftar <participants>
// yang dibangun library. Jadi versi "asli" sPR Baileys-mod lama (pesan tampil di dalam grup yang sama, tapi
// cuma device tertentu yang punya kuncinya sehingga bisa didekripsi) butuh membangun ulang seluruh fanout
// Signal/sender-key secara manual lewat `client.lowlevel.sendNode` — mereplikasi logika internal yang tidak
// diekspos publik dan tidak bisa diuji di sandbox ini (tidak ada jaringan WhatsApp). Memaksakannya tanpa bisa
// diuji berisiko besar: salah sedikit bisa memicu pesan nyasar atau sesi rusak di WhatsApp sungguhan.
//
// Implementasi ini memberi hasil yang SETARA secara fungsional (isi pesan tetap rahasia dari pihak yang tidak
// dituju) lewat jalur yang benar-benar didukung & aman: kirim pesan pribadi (1:1) sungguhan ke tiap target lewat
// `sock.relayMessage`/`sock.sendMessage` resmi zapo-js (end-to-end terenkripsi seperti biasa), lalu — kalau
// dipanggil dari grup — opsional kirim notice tanpa isi ke grup supaya anggota lain tahu ada relay tanpa bisa
// membaca isinya sama sekali.
import { decodeJid } from "@/client/serialize.js";

/**
 * @param {object} sock
 * @param {string} groupJid - chat asal perintah (dipakai utk notice & utk mode "exclude").
 * @param {object} content - proto mentah ({ extendedTextMessage: {...} }, dst.) atau { text }.
 * @param {object} opts
 * @param {"include"|"exclude"} [opts.mode="include"] - "include": kirim privat hanya ke opts.target.
 *   "exclude": kirim privat ke seluruh anggota grup KECUALI opts.target (butuh groupJid berupa grup).
 * @param {string[]} opts.target - JID target (mention/quoted sender).
 * @param {boolean} [opts.notice=true] - kirim notice tanpa isi ke grup setelah relay.
 * @param {string} [opts.noticeText]
 */
async function sPR(sock, groupJid, content, opts = {}) {
  const mode = opts.mode === "exclude" ? "exclude" : "include";
  const explicit = [...new Set((opts.target ?? []).map(decodeJid).filter(Boolean))];
  if (!explicit.length)
    throw new Error("sPR butuh minimal satu target (mention atau reply pesan).");

  let targets = explicit;
  if (mode === "exclude") {
    if (!groupJid?.endsWith("@g.us"))
      throw new Error("Mode --exclude hanya bisa dipakai di dalam grup.");
    const meta = await sock.groupMetadata(groupJid).catch(() => null);
    const botId = decodeJid(sock.user?.id || sock.user?.jid || "");
    const members = (meta?.participants ?? []).map(p => decodeJid(p.id)).filter(Boolean);
    targets = members.filter(j => j !== botId && !explicit.includes(j));
    if (!targets.length)
      throw new Error(
        "Tidak ada anggota grup lain untuk dijadikan tujuan relay (selain target yang disembunyikan)."
      );
  }

  const sent = [];
  for (const jid of targets) {
    try {
      const id = await sock.relayMessage(jid, content, {});
      sent.push({ jid, id });
    } catch (e) {
      sent.push({ jid, error: e?.message || String(e) });
    }
  }

  if (opts.notice !== false && groupJid?.endsWith("@g.us")) {
    await sock
      .sendMessage(groupJid, {
        text:
          opts.noticeText ||
          (mode === "exclude"
            ? "🔒 Pesan privat telah dikirim ke seluruh anggota grup, kecuali target yang disembunyikan."
            : "🔒 Pesan privat telah dikirim ke target tertentu.")
      })
      .catch(() => {});
  }

  return { mode, targets, sent };
}
export default sPR;

export { sPR };
