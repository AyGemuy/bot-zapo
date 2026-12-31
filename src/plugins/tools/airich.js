export default {
  name: "airich",
  aliases: ["richmsg", "aiui", "codeblock", "tablemsg", "latex"],
  description:
    "Membuat pesan interaktif AI Rich (Code, Table, LaTeX, Cards, Progress, Imagine) via zapo-js",
  category: "Tools",
  example: ".airich code js console.log('hello')\n.airich table\n.airich task\n.airich latex",
  async execute({ sock, ctx, msg, app }) {
    try {
      const prefix = ctx.prefix || ".";
      const botName = app.config?.name || "bot-zapo";
      const botFooter = app.config?.footer || "– bot-zapo • Multi-Device";
      const botContext = app.config?.utils?.contextInfo || {};
      const args = ctx.args || [];
      const mode = (args[0] || "").toLowerCase();
      if (mode === "code") {
        const lang = args[1] || "javascript";
        const codeInput =
          args.slice(2).join(" ") ||
          (ctx.quoted?.text
            ? ctx.quoted.text
            : `// Example Snippet\nasync function main() {\n  console.log("Hello from ${botName} AI!");\n}`);
        ctx.react?.("⏳");
        if (typeof sock.airich === "function") {
          await sock
            .airich()
            .setTitle(`Snippet: ${lang.toUpperCase()}`)
            .setFooter(botFooter)
            .setContextInfo(botContext)
            .addCode(lang, codeInput)
            .send(ctx.id);
        } else {
          await ctx.send.to(
            ctx.id,
            {
              aiRich: {
                language: lang,
                code: codeInput,
                header: `**Code Snippet (${lang})**`,
                footer: botFooter
              }
            },
            {
              quoted: msg
            }
          );
        }
        return ctx.react?.("✅");
      }
      if (mode === "table") {
        ctx.react?.("⏳");
        const tableData = [
          ["Fitur", "Free", "Premium", "VIP"],
          ["Limit", "20 / Hari", "Unlimited", "Unlimited"],
          ["AI Rich", "❌", "✅", "✅"],
          ["Group Security", "❌", "✅", "✅"],
          ["Kecepatan", "Normal", "Prioritas", "Ultra Fast"]
        ];
        if (typeof sock.airich === "function") {
          await sock
            .airich()
            .setTitle("Paket Langganan Bot")
            .setFooter(botFooter)
            .setContextInfo(botContext)
            .addTable(tableData)
            .addSuggest(["Upgrade Premium", "Hubungi Owner"])
            .send(ctx.id);
        } else {
          await ctx.send.to(
            ctx.id,
            {
              aiRich: {
                table: ["Paket Langganan Bot", ...tableData],
                footer: botFooter
              }
            },
            {
              quoted: msg
            }
          );
        }
        return ctx.react?.("✅");
      }
      if (mode === "task" || mode === "progress") {
        ctx.react?.("⏳");
        if (typeof sock.airich === "function") {
          await sock
            .airich()
            .setTitle("Pipeline Automation Server")
            .setFooter(botFooter)
            .setContextInfo(botContext)
            .addThinkingStatus("Memverifikasi kredensial akun...", "WEB_SEARCH")
            .addTask({
              taskId: "t1",
              title: "Autentikasi Session",
              subtitle: "Turso & SQLite Keyv",
              status: "DONE"
            })
            .addTask({
              taskId: "t2",
              title: "Sinkronisasi Chat & Kontak",
              subtitle: "Mengambil history...",
              status: "RUNNING"
            })
            .addTask({
              taskId: "t3",
              title: "Pembersihan Cache Kedaluwarsa",
              status: "PENDING"
            })
            .addProgressStatus("Sistem beroperasi optimal (85%)", true)
            .send(ctx.id);
          return ctx.react?.("✅");
        }
      }
      if (mode === "latex") {
        ctx.react?.("⏳");
        const formulaImg =
          "https://server.wallpaperalchemy.com/storage/wallpapers/121/4k-anime-wallpaper-starry-night-adventure.jpg";
        if (typeof sock.airich === "function") {
          await sock
            .airich()
            .setTitle("Persamaan Fisika Kuantum")
            .setFooter(botFooter)
            .setContextInfo(botContext)
            .addText("Rumus Kesetaraan Massa dan Energi (Einstein):")
            .addLatex({
              expression: "E = mc^2",
              imageUrl: formulaImg,
              width: 300,
              height: 60
            })
            .send(ctx.id);
          return ctx.react?.("✅");
        }
      }
      if (mode === "imagine") {
        ctx.react?.("⏳");
        const prompt = args.slice(1).join(" ") || "Anime girl starry night 4k masterpiece";
        if (typeof sock.airich === "function") {
          await sock
            .airich()
            .setTitle("Meta AI Imagine Engine")
            .setFooter(botFooter)
            .setContextInfo(botContext)
            .addText(`🎨 *Prompt*: \`${prompt}\``)
            .addImagine({
              mediaType: "image",
              status: "GENERATING",
              estimatedMs: 4e3
            })
            .send(ctx.id);
          return ctx.react?.("✅");
        }
      }
      if (mode === "html" || mode === "htmltabs") {
        ctx.react?.("⏳");
        // layar HTML di dalam bubble rich: satu layar (html) atau beberapa tab (htmltabs)
        const card = (judul, isi, warna) => `
<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;padding:16px;border-radius:16px;background:${warna};color:#fff">
  <div style="font-size:13px;opacity:.75;letter-spacing:.08em;text-transform:uppercase">${botName}</div>
  <div style="font-size:22px;font-weight:700;margin:6px 0 10px">${judul}</div>
  <div style="font-size:14px;line-height:1.6;opacity:.95">${isi}</div>
</div>`;
        const html =
          mode === "html"
            ? card("Ping singkat", "Bot siap menerima perintah. Ketuk saran di bawah untuk mencoba fitur lain.", "#0f172a")
            : [
                { title: "Ringkas", html: card("Ringkas", "Ringkasan status bot dalam satu layar.", "#0f172a") },
                { title: "Detail", html: card("Detail", "Rincian teknis: runtime, memori, dan versi.", "#1e293b") }
              ];
        const { richReport } = await import("@/ui/rich-info.js");
        const sent = await richReport(ctx, {
          title: "🧩 Rich HTML",
          text: "_Layar HTML dirender di dalam bubble unified response._",
          html,
          htmlTitle: "Preview",
          suggest: ["Coba .ping", "Coba .sc"],
          footer: botFooter
        }, { quoted: msg });
        if (!sent) await ctx.reply("Rich HTML tidak didukung di chat ini.", { quoted: msg });
        return ctx.react?.("✅");
      }
      const help = `–  *A I  R I C H  B U I L D E R*

Rancang pesan interaktif kaya fitur langsung via zapo-js:

┌  ◦  *Code Block* : \`${prefix}airich code <lang> <syntax>\`
│  ◦  *Tabel Interaktif* : \`${prefix}airich table\`
│  ◦  *Progress & Task* : \`${prefix}airich task\`
│  ◦  *Rumus LaTeX* : \`${prefix}airich latex\`
│  ◦  *Imagine AI Card* : \`${prefix}airich imagine <prompt>\`
└  ◦  *Rich HTML* : \`${prefix}airich html\` · \`${prefix}airich htmltabs\`

_${botFooter}_`;
      return await ctx.send.to(
        ctx.id,
        {
          text: help,
          contextInfo: botContext
        },
        {
          quoted: msg
        }
      );
    } catch (err) {
      console.error("[AIRICH Error]:", err);
      ctx.react?.("❌");
      ctx.fail(`Gagal: ${err?.message || err}`);
    }
  }
};
