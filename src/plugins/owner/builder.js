// Uji semua builder pesan dari chat: A2UI/bloks, ButtonV3 (template), LiveMessage, Quorum, Digest,
// Rich satu baris, dan fallback teks AIRich. Statusnya juga menunjukkan paritas dengan lib/Builders acuan.
import {
  MB,
  BUILDER_PARITY,
  MESSAGE_BUILDER_VERSION,
  buildPlainAIRichContent,
  renderAIRichSectionsAsText,
  progressBar
} from "@/client/builders/index.js";

const DEMOS = {
  status: "Daftar builder + versi",
  a2ui: "Widget A2UI (bloks) lengkap",
  buttonv3: "Tombol template legacy (3 tombol)",
  live: "Pesan hidup dengan bar progres",
  quorum: "Voting grup (quorum)",
  digest: "Ringkasan kejadian (digest)",
  rich: "Rich card satu baris",
  plain: "Fallback teks rich (tanpa renderer)"
};

export default {
  name: "builder",
  aliases: ["builders", "mb"],
  description:
    "Uji dan lihat status semua builder pesan (A2UI, ButtonV3, LiveMessage, Quorum, Digest, Rich)",
  category: "Owner",
  owner: true,
  select: true,
  example: ".builder | .builder status | .builder a2ui | .builder live | .builder quorum",
  async execute({ ctx, sock, msg, app }) {
    const P = ctx.prefix || ".";
    const what = String(ctx.args?.[0] || "").toLowerCase();
    const foot = app.config?.footer || "";

    const list = () =>
      ctx.pickList(
        "Builder pesan",
        Object.entries(DEMOS).map(([id, desc]) => ({
          title: id.toUpperCase().slice(0, 24),
          description: desc.slice(0, 72),
          id: `${P}builder ${id}`
        })),
        {
          body: `*Builder pesan*\n\nVersi bot ${MESSAGE_BUILDER_VERSION} · paritas lib/Builders ${BUILDER_PARITY}\n\nPilih builder untuk dikirim sebagai contoh.`,
          button: "Pilih builder"
        }
      );

    if (!what) return list();
    if (what === "status") {
      const rows = Object.entries(MB.builders)
        .map(([name, value]) => `▸ *${name}* — ${typeof value === "function" ? "siap" : "?"}`)
        .join("\n");
      return ctx.reply(
        `*Status builder*\n\n${rows}\n\nVersi bot *${MESSAGE_BUILDER_VERSION}* · paritas *${BUILDER_PARITY}*\nContoh: ${P}builder a2ui · ${P}builder live · ${P}builder quorum`,
        { noButtons: true }
      );
    }

    if (what === "a2ui") {
      const ui = ctx.a2ui();
      const head = ui.text(app.config?.name || "Bot", { variant: "title" });
      const sub = ui.text("Widget A2UI lengkap: teks, gambar, progres, tombol", {
        variant: "body"
      });
      const bar = ui.progressBar(72, { max: 100 });
      const av = ui.avatar(
        app.config?.icon || app.config?.thumb || "https://files.catbox.moe/1n5p8k.png"
      );
      const badge = ui.badge(ui.text("Aktif", { variant: "caption" }), { label: "beta" });
      const row = ui.row([av, ui.column([head, sub])]);
      const pick = ui.choicePicker("Pilih menu", [
        { label: "Menu utama", value: "menu" },
        { label: "Semua fitur", value: "allmenu" }
      ]);
      const tab = ui.tabs([ui.text("Ringkas"), ui.text("Detail")]);
      const btn = ui.button(ui.text("Buka sumber", { variant: "label" }), { variant: "primary" });
      const card = ui.card(
        ui.column([row, bar, badge, pick, tab, btn, ui.divider(), ui.spacer({ height: 8 })])
      );
      ui.root([card]);
      return ui.send(sock, ctx.chat, {
        bodyText: "Kartu A2UI",
        footer: foot,
        buttons: [
          {
            name: "cta_url",
            params: {
              display_text: "Source",
              url: `https://github.com/${app.config?.repo || "AyGemuy/bot-zapo"}`,
              merchant_url: "https://github.com"
            }
          }
        ],
        quoted: msg
      });
    }

    if (what === "buttonv3") {
      const v3 = new MB.ButtonV3(sock)
        .setBody(`Contoh templateMessage (generasi 1).\nVersi builder ${MESSAGE_BUILDER_VERSION}.`)
        .setFooter(foot)
        .addReply("Menu", `${P}menu`)
        .addReply("Semua", `${P}allmenu`)
        .addUrl("GitHub", `https://github.com/${app.config?.repo || "AyGemuy/bot-zapo"}`);
      const { errors } = v3.validate();
      if (errors.length) return ctx.fail(`ButtonV3 tidak valid:\n▸ ${errors.join("\n▸ ")}`);
      await v3.send(ctx.chat, { quoted: msg });
      return null;
    }

    if (what === "live") {
      const steps = ["unduh", "ekstrak", "unggah"];
      const live = MB.createLiveMessage(sock, ctx.chat, {
        state: { step: 0, total: steps.length },
        throttleMs: 1200,
        render: s =>
          `*Proses*\n${progressBar(s.step, s.total)}\n${steps[Math.min(s.step, steps.length - 1)]}…`
      });
      await live.start();
      for (let i = 1; i <= steps.length; i++) {
        await new Promise(r => setTimeout(r, 400));
        live.set({ step: i });
      }
      await live.finish({ step: steps.length });
      return null;
    }

    if (what === "quorum") {
      const q = MB.createQuorum({
        question: "Setujui usulan ini?",
        eligible: [ctx.sender, ...(ctx.isGroup ? ["a@s.whatsapp.net", "b@s.whatsapp.net"] : [])],
        thresholdRatio: 0.5,
        ttlMs: 60_000
      });
      const text = MB.renderQuorum(q.result, { title: "Voting grup" });
      return ctx.send.cta
        ? ctx.send.cta(text, foot, [], { jid: ctx.chat })
        : ctx.reply(text, { noButtons: true });
    }

    if (what === "digest") {
      const dg = MB.createDigest({ every: "hourly", title: "Ringkasan uji", format: e => e.text });
      dg.add({ text: "pesan pertama" });
      dg.add({ text: "pesan kedua" });
      const { text } = dg.flush();
      return ctx.reply(text, { noButtons: true });
    }

    if (what === "rich") {
      const rich = MB.jap(sock, {
        title: "Rich satu baris",
        subtitle: app.config?.name || "Bot",
        markdown: "# Halo\n- satu\n- dua",
        keyValue: { Versi: MESSAGE_BUILDER_VERSION, Paritas: BUILDER_PARITY },
        progress: { label: "Uji", value: 3, max: 3 },
        suggestions: ["ping", "sc"],
        footer: foot
      });
      await rich.send(ctx.chat, { quoted: msg });
      return null;
    }

    if (what === "plain") {
      const rich = MB.jap(sock, {
        title: "Fallback teks",
        text: "Kartu ini dirender sebagai teks biasa.",
        tip: "aman di semua perangkat"
      });
      const text = renderAIRichSectionsAsText(rich._sections, {
        title: rich._title,
        footer: rich._footer
      });
      const content = buildPlainAIRichContent(text, {
        mode: "interactive",
        buttons: [{ display_text: "Menu", id: `${P}menu` }],
        footer: foot
      });
      await sock.sendMessage(ctx.chat, content, { quoted: msg });
      return null;
    }

    return ctx.fail(`Builder *${what}* tidak dikenal.\n\n_Contoh:_ ${P}builder status`);
  }
};
