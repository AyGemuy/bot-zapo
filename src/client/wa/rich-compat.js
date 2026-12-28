// Kompatibilitas rich: pengaturan edit susulan & salinan teks untuk pengguna WhatsApp Web/Desktop.
import * as custom from "@/core/custom.js";

const EDIT = {
  auto: "Otomatis — edit hanya untuk rich unified/bloks",
  penuh: "Selalu edit (isi penuh, perilaku lama)",
  isi: "Selalu edit (isi dalam saja)",
  mati: "Tanpa edit susulan"
};
const PC = {
  tambah: "Rich + salinan teks",
  teks: "Teks saja",
  mati: "Rich saja"
};

const FORMAT = {
  umum: "Umum — seperti bot kebanyakan (tanpa node <bot>)",
  unified: "Umum + paksa unified (untuk yang tidak tampil di PC)",
  lama: "Lama — format script sebelumnya"
};
// jid bot & format penerusan mengikuti FionyBot/JH-Zapo (lib/jhai.js)
const BOT_SUB = "867051314767696@bot";
const BOT_UNIFIED = "236911050403982@bot";
const GROUP_BIZ = {
  tag: "biz",
  attrs: {},
  content: [
    {
      tag: "interactive",
      attrs: { type: "native_flow", v: "1" },
      content: [{ tag: "native_flow", attrs: { v: "9", name: "mixed" }, content: [] }]
    }
  ]
};

/** Samakan pesan rich dengan format umum. Mengubah `message` di tempat, mengembalikan additionalNodes. */
function toCommonFormat(jid, message, nodes) {
  const rich = message?.botForwardedMessage?.message?.richResponseMessage;
  if (!rich) return nodes;
  // rich native (tanpa botMetadata) diperlakukan sama seperti .ping walau memuat HTML
  const unified = Boolean(rich.unifiedResponse?.data?.length && message.messageContextInfo?.botMetadata);
  const info = rich.contextInfo;
  rich.contextInfo = {
    ...(info && typeof info.toJSON === "function" ? { ...info } : (info ?? {})),
    forwardingScore: unified ? 1 : 999,
    isForwarded: true,
    forwardedAiBotMessageInfo: { botJid: unified ? BOT_UNIFIED : BOT_SUB },
    forwardOrigin: 4
  };
  // rich submessages dikirim tanpa botMetadata; unified tetap membawanya
  if (!unified && message.messageContextInfo) message.messageContextInfo.botMetadata = null;
  if (!String(jid).endsWith("@g.us") || (nodes ?? []).some(n => n?.tag === "biz")) return nodes;
  return [...(nodes ?? []), GROUP_BIZ];
}

function getRichSetting() {
  const s = custom.store().rich ?? {};
  return {
    format: s.format in FORMAT ? s.format : "umum",
    edit: s.edit in EDIT ? s.edit : "auto",
    pc: s.pc in PC ? s.pc : "tambah"
  };
}
function setRichSetting(patch) {
  custom.store().rich = { ...getRichSetting(), ...patch };
  custom.save();
  return getRichSetting();
}

// perangkat pengirim dibaca dari pola id pesan (web 3E.. 22 karakter, desktop 3F.. / 18 karakter)
const isPcId = id => {
  const s = String(id ?? "");
  if (/^3A.{18}$/.test(s) || /^(.{21}|.{32})$/.test(s)) return false;
  return /^3E.{20}$/.test(s) || /^3F|^.{18}$/.test(s);
};
const pcChats = new Map(); // jid → kedaluwarsa (perintah terakhir di chat itu datang dari PC)
function noteDevice(key, ...jids) {
  if (!key?.id) return;
  const pc = isPcId(key.id);
  for (const jid of jids) {
    if (!jid) continue;
    if (pc) pcChats.set(jid, Date.now() + 120_000);
    else pcChats.delete(jid);
  }
  if (pcChats.size > 500) pcChats.delete(pcChats.keys().next().value);
}
const fromPc = jid => (pcChats.get(jid) ?? 0) > Date.now();

const table = rows =>
  rows
    .map(r => (Array.isArray(r) ? r : (r?.items ?? r?.cells ?? [])))
    .map(c => c.map(x => (typeof x === "string" ? x : (x?.text ?? ""))).join(" | "))
    .join("\n");

/** Versi teks biasa dari pesan rich (dipakai bila klien tidak menampilkan rich). */
function richToText(message) {
  const rich = message?.botForwardedMessage?.message?.richResponseMessage ?? message?.richResponseMessage;
  if (!rich) return "";
  const out = [];
  for (const s of rich.submessages ?? []) {
    if (s.messageText) out.push(s.messageText);
    else if (s.tableMetadata?.rows) out.push(table(s.tableMetadata.rows));
    else if (s.codeMetadata?.codeBlocks)
      out.push("```\n" + s.codeMetadata.codeBlocks.map(b => b.codeContent ?? "").join("") + "\n```");
  }
  if (!out.length && rich.unifiedResponse?.data?.length) {
    try {
      const raw = Buffer.from(rich.unifiedResponse.data);
      let json = raw.toString();
      if (json[0] !== "{") json = Buffer.from(json, "base64").toString();
      for (const section of JSON.parse(json).sections ?? []) {
        const vm = section.view_model ?? {};
        for (const p of vm.primitives ?? [vm.primitive]) {
          if (!p) continue;
          if (typeof p.text === "string") out.push(p.text);
          else if (p.code_blocks) out.push("```\n" + p.code_blocks.map(b => b.content).join("") + "\n```");
          else if (p.rows) out.push(table(p.rows));
        }
      }
    } catch {}
  }
  return out.join("\n\n").replace(/\*\*(.+?)\*\*/g, "*$1*").trim();
}

export { FORMAT, toCommonFormat, EDIT, PC, getRichSetting, setRichSetting, isPcId, noteDevice, fromPc, richToText };
