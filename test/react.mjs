// Uji indikator proses: mode react / edit / off, emoji per status, bar & loading yang di-edit, selesai (hapus/edit/keep).
import assert from "node:assert/strict";
import { app } from "../src/core/state.js";
import { getReactions, mapReaction, reactionKey, REACTION_DEFAULTS } from "../src/ui/reactions.js";
import {
  makeBar,
  renderLoading,
  startLoading,
  finishLoading,
  loadingActive,
  BAR_STYLES
} from "../src/ui/loading.js";
let n = 0;
const ok = (v, m) => (assert.ok(v, m), n++, console.log("  ✓ " + m));
const sleep = ms => new Promise(r => setTimeout(r, ms));
app.config = { ...(app.config || {}) };
app.db = { custom: {} };

console.log("== emoji per status (config) ==");
ok(
  getReactions().mode === "react" && mapReaction("✅") === "✅",
  "bawaan: mode react, emoji kanonik apa adanya"
);
app.config.react = { success: "🟢", error: "🔴", info: "📢", deny: "⛔", search: "🔎" };
ok(
  mapReaction("✅") === "🟢" && mapReaction("❌") === "🔴",
  "config.react menggantikan sukses/error"
);
ok(
  mapReaction("ℹ️") === "📢" && mapReaction("🚫") === "⛔" && mapReaction("🔍") === "🔎",
  "info / deny / search ikut dipetakan"
);
ok(mapReaction("🎉") === "🎉", "emoji non-status tidak diubah");
ok(
  reactionKey("💭") === "think" && reactionKey("📥") === "download",
  "kunci think & download dikenali"
);
app.db.custom.reactions = { success: "👍" };
ok(mapReaction("✅") === "👍", "dashboard menimpa config");
app.db.custom.reactions = undefined;

console.log("== mode off ==");
app.config.react = { mode: "off" };
ok(mapReaction("✅") === null && mapReaction("🎉") === null, "off: semua reaksi dibuang");
ok(mapReaction("") === "", 'off: hapus reaksi ("") tetap lewat');
app.config.react = { enabled: false };
ok(getReactions().mode === "off", "enabled:false lama = off");
app.config.react = {};

console.log("== bar ==");
ok(makeBar(40, { width: 10, style: "block" }) === "▰▰▰▰▱▱▱▱▱▱", "bar block 40%");
ok(
  makeBar(100, { width: 5, style: "solid" }) === "█████" &&
    makeBar(0, { width: 5, style: "solid" }) === "░░░░░",
  "bar solid 0/100%"
);
ok(
  makeBar(50, { width: 4, style: "custom", fill: "#", empty: "-" }) === "##--",
  "bar custom fill/empty"
);
ok(makeBar(50, { width: 4, style: "dot", fill: "X" }) === "XX○○", "fill menimpa gaya");
ok(
  Object.values(BAR_STYLES).every(([a, b]) => a && b),
  "semua gaya punya isi & kosong"
);
const L = getReactions().loading;
const t = renderLoading(L, { key: "search", sec: 3, pct: 40, tick: 2, icon: "⏳" });
ok(
  t.includes("Sedang mencari*..") && t.includes("40%") && t.includes("▰"),
  "teks loading per status + titik + bar + persen"
);
ok(
  renderLoading({ ...L, template: "{text} [{bar}] {pct}% {sec}s" }, { pct: 10, sec: 7.9 }).endsWith(
    "10% 7s"
  ),
  "template kustom"
);

console.log("== loading edit pesan ==");
const log = [];
const mkCtx = () => {
  const c = {
    chat: "1@s.whatsapp.net",
    reply: async text => (
      log.push(["send", text]),
      { key: { id: "MSG1", remoteJid: "1@s.whatsapp.net", fromMe: true } }
    ),
    sendMessage: async (jid, content) => (log.push(["send2", content]), {})
  };
  return c;
};
app.config.react = {
  mode: "edit",
  loading: { interval: 800, text: "Menunggu", width: 6, finish: "delete" }
};
let ctx = mkCtx();
startLoading(ctx);
startLoading(ctx);
await sleep(30);
ok(
  log.filter(l => l[0] === "send").length === 1 && /Menunggu/.test(log[0][1]),
  "loading dikirim sekali (panggilan ganda diabaikan)"
);
ok(loadingActive(ctx), "loading aktif");
await sleep(1700);
const edits = log.filter(l => l[0] === "send2" && l[1].edit);
ok(
  edits.length >= 1 && edits.every(e => e[1].edit.id === "MSG1" && /▰|▱/.test(e[1].text)),
  `loading di-edit lewat editKey (${edits.length}x)`
);
await finishLoading(ctx, "success");
ok(
  !loadingActive(ctx) && log.at(-1)[1].delete?.id === "MSG1",
  "selesai + finish=delete → pesan dihapus (revoke)"
);
const before = log.length;
await sleep(1000);
ok(log.length === before, "tidak ada edit setelah selesai");

app.config.react.loading.finish = { success: "delete", error: "edit" };
ctx = mkCtx();
log.length = 0;
startLoading(ctx, "think");
await sleep(30);
await finishLoading(ctx, "error");
ok(
  log.at(-1)[1].edit && log.at(-1)[1].text === "❌ *Gagal*",
  "finish per status: error → diubah jadi teks hasil"
);

app.config.react.loading.finish = "keep";
ctx = mkCtx();
log.length = 0;
startLoading(ctx);
await sleep(30);
await finishLoading(ctx, "success");
ok(
  log.at(-1)[1].edit && /100%/.test(log.at(-1)[1].text) && /Selesai/.test(log.at(-1)[1].text),
  "finish=keep → bar 100% + teks hasil"
);

console.log("== batas aman ==");
app.config.react = { mode: "edit", loading: { interval: 1, maxEdits: 2, finish: "delete" } };
ctx = mkCtx();
log.length = 0;
startLoading(ctx);
await sleep(2700);
ok(log.filter(l => l[1]?.edit).length <= 2, "interval dibatasi min 800ms & maxEdits dihormati");
await finishLoading(ctx, "success");
ctx = {
  chat: "x",
  reply: async () => {
    throw new Error("gagal kirim");
  },
  sendMessage: async () => ({})
};
startLoading(ctx);
await sleep(30);
await finishLoading(ctx, "success");
ok(true, "gagal kirim pesan loading tidak melempar");
console.log(`\n${n} lulus`);
process.exit(0);
