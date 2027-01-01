import axios from "axios";

import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";
const V17_URL = `${app.config?.api?.wudysoft}/api/tools/cek-resi/v17`;
const V18_URL = `${app.config?.api?.wudysoft}/api/tools/cek-resi/v18`;
const ITEMS_PER_PAGE = 8;
const POPULAR_COURIERS = [
  {
    name: "J&T Express",
    format: "jnt",
    desc: "J&T Express Standard & EZ"
  },
  {
    name: "JNE Express",
    format: "jne",
    desc: "Jalur Nugraha Ekakurir (REG/YES/OKE)"
  },
  {
    name: "SiCepat Ekspres",
    format: "sicepat",
    desc: "SiCepat REG, SIUNTUNG & BEST"
  },
  {
    name: "AnterAja",
    format: "anteraja",
    desc: "AnterAja Reguler & Next Day"
  },
  {
    name: "Shopee Xpress (SPX)",
    format: "spx",
    desc: "Shopee Express Standard & Hemat"
  },
  {
    name: "Ninja Xpress",
    format: "ninja",
    desc: "Ninja Van Logistics Indonesia"
  },
  {
    name: "ID Express",
    format: "ide",
    desc: "ID Express Service Standard"
  },
  {
    name: "Pos Indonesia",
    format: "pos",
    desc: "Pos Kilat Khusus & Pos Express"
  },
  {
    name: "Wahana Express",
    format: "wahana",
    desc: "Wahana Prestasi Logistik"
  },
  {
    name: "TIKI",
    format: "tiki",
    desc: "Titipan Kilat (REG/ONS/TDS)"
  },
  {
    name: "Lion Parcel",
    format: "lion",
    desc: "Lion Parcel (ONEPACK/REGPACK)"
  },
  {
    name: "Paxel",
    format: "paxel",
    desc: "Paxel Same Day Delivery"
  },
  {
    name: "SAP Express",
    format: "sap",
    desc: "Satria Antaran Prima"
  }
];

function parseResiFlags(rawStr) {
  const rest = {};
  let cleanText = rawStr;
  const flagRegex =
    /--([a-zA-Z0-9_-]+)(?:\s+("[^"]*"|'[^']*'|([^-\s]+(?:\s+[^-\s]+)*?(?=\s+--|$))))?/g;
  const matches = [...rawStr.matchAll(flagRegex)];
  for (const match of matches) {
    const key = match[1].toLowerCase();
    let val = match[2] || match[3] || true;
    if (typeof val === "string") {
      val = val.trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
    }
    rest[key] = val;
    cleanText = cleanText.replace(match[0], "");
  }
  return {
    rest,
    cleanText: cleanText.trim()
  };
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function generateResiCanvasHtml({ resi, courier, status, service, receiver, history = [] }) {
  const isDelivered = /delivered|terkirim|selesai|sampai/i.test(status);
  const statusColor = isDelivered ? "#10b981" : "#3b82f6";
  const timelineHtml = history
    .slice(0, 7)
    .map((h, i) => {
      const isLatest = i === 0;
      const time = h.datetime || h.waktu || "-";
      const desc = h.description || h.keterangan || "";
      const loc = h.tempat ? ` (${h.tempat})` : "";
      return `
      <div class="timeline-item">
        <div class="timeline-dot ${isLatest ? "latest" : ""}"></div>
        <div class="timeline-content">
          <div class="timeline-time">${time}</div>
          <div class="timeline-desc ${isLatest ? "latest-text" : ""}">${desc}${loc}</div>
        </div>
      </div>
    `;
    })
    .join("");
  return htmlFile("tools/cek-resi", { statusColor, status, resi, courier, service, receiver, timelineHtml });
}
export default {
  name: "cekresi",
  aliases: ["resi", "track"],
  description:
    "Cek resi pengiriman otomatis lengkap dengan menu pemilihan kurir via CTA & Canvas Card.",
  category: "Tools",
  limit: true,
  example:
    "resi 11004324915349 (Pilih kurir via tombol)\nresi anteraja 11004324915349\nresi --list (Daftar ekspedisi)",
  async execute({ sock, ctx, msg }) {
    const prefix = ctx.prefix || ".";
    const botName = app.config?.name || "bot-zapo";
    const footer = app.config.footer || app.config?.footer || `_${botName}_`;
    const targetJid = ctx.chat || ctx.id;
    try {
      const rawText = (ctx.query || "").trim();
      const { rest, cleanText } = parseResiFlags(rawText);
      let expedisi = rest.exp || rest.expedisi || rest.courier || "";
      let resi = rest.resi || rest.no || "";
      let availableCouriers = POPULAR_COURIERS;
      try {
        const v17ListRes = await axios.get(`${V17_URL}?action=list`, {
          timeout: 8e3
        });
        if (Array.isArray(v17ListRes.data?.couriers) && v17ListRes.data.couriers.length > 0) {
          availableCouriers = v17ListRes.data.couriers.map(c => ({
            name: c.name,
            format: c.format,
            desc: `Ekspedisi ${c.name}`
          }));
        }
      } catch {}
      const parts = cleanText.split(/\s+/).filter(Boolean);
      if (!expedisi && !resi) {
        if (parts.length === 1 && /^[a-zA-Z0-9_-]{5,}$/.test(parts[0])) {
          resi = parts[0];
        } else if (parts.length >= 2) {
          expedisi = parts[0].toLowerCase();
          resi = parts[1];
        }
      } else if (!resi && parts.length >= 1) {
        resi = parts[0];
      }
      if (rest.list || rest.couriers || (!expedisi && resi) || !cleanText) {
        const page = Math.max(1, Number(rest.page) || 1);
        const totalPages = Math.ceil(availableCouriers.length / ITEMS_PER_PAGE) || 1;
        const pageItems = availableCouriers.slice(
          (page - 1) * ITEMS_PER_PAGE,
          page * ITEMS_PER_PAGE
        );
        const rows = pageItems.map((c, idx) => {
          const globalIdx = (page - 1) * ITEMS_PER_PAGE + idx + 1;
          const cmdAction = resi
            ? `${prefix}resi ${c.format} ${resi}`
            : `${prefix}resi --exp ${c.format}`;
          return {
            title: `${globalIdx}. ${c.name}`.slice(0, 24),
            id: cmdAction,
            description: `${c.desc || c.name} • [${c.format}]`.slice(0, 60)
          };
        });
        const baseCmd = resi ? `${prefix}resi ${resi}` : `${prefix}resi --list`;
        const buttons = [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: `PILIH EKSPEDISI (${pageItems.length})`,
              sections: [
                {
                  title: `DAFTAR KURIR LOGISTIK (Hal ${page}/${totalPages})`,
                  rows
                }
              ]
            })
          }
        ];
        if (page > 1) {
          buttons.push({
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: `⬅️ Hal ${page - 1}`,
              id: `${baseCmd} --page ${page - 1}`
            })
          });
        }
        if (page < totalPages) {
          buttons.push({
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: `➡️ Hal ${page + 1}`,
              id: `${baseCmd} --page ${page + 1}`
            })
          });
        }
        const bodyText = resi
          ? `– *P I L I H  E K S P E D I S I*\n\n` +
            `┌ ◦ *Nomor Resi* : \`${resi}\`\n` +
            `├ ◦ *Total Kurir* : ${availableCouriers.length} Layanan\n` +
            `└ ◦ *Halaman* : ${page} / ${totalPages}\n\n` +
            `_Silakan pilih kurir ekspedisi dari menu tombol di bawah untuk melacak paket Anda:_`
          : `– *C E K  R E S I  -  K U R I R*\n\n` +
            `┌ ◦ *Format* : \`${prefix}resi <ekspedisi> <no_resi>\`\n` +
            `├ ◦ *Contoh* : \`${prefix}resi jnt 11004324915349\`\n` +
            `└ ◦ *Total Kurir* : ${availableCouriers.length} Ekspedisi\n\n` +
            `_Pilih kurir di bawah ini:_`;
        const options = {
          params: {
            bottom_sheet: {
              in_thread_buttons_limit: 1,
              divider_indices: [1],
              list_title: `Daftar Kurir Logistik`,
              button_title: `Buka Hal ${page}`
            }
          },
          quoted: msg
        };
        if (typeof ctx.send.cta === "function") {
          return await ctx.send.cta(bodyText, footer, buttons, options);
        } else {
          let fallback =
            `${bodyText}\n\n` +
            rows.map(r => `• *${r.title}*\n  Perintah: \`${r.id}\``).join("\n\n");
          if (totalPages > 1) {
            fallback += `\n\n_Pindah Halaman: Ketik \`${baseCmd} --page ${page < totalPages ? page + 1 : page - 1}\`_`;
          }
          return await ctx.reply(fallback);
        }
      }
      await ctx.react("⏳");
      let courierFormat = null;
      let useV17 = false;
      let v17Data = null;
      let v18Data = null;
      const matchV17 = availableCouriers.find(
        c =>
          c.format.toLowerCase() === expedisi.toLowerCase() ||
          c.name.toLowerCase().includes(expedisi.toLowerCase())
      );
      if (matchV17) {
        courierFormat = matchV17.format;
        useV17 = true;
      }
      if (useV17 && courierFormat) {
        try {
          const v17Check = await axios.get(`${V17_URL}?action=check`, {
            params: {
              expedisi: courierFormat,
              resi
            },
            timeout: 3e4
          });
          if (v17Check.data && v17Check.data.success) {
            v17Data = v17Check.data;
          } else {
            useV17 = false;
          }
        } catch {
          useV17 = false;
        }
      }
      if (!useV17) {
        const v18Check = await axios.get(`${V18_URL}?action=check`, {
          params: {
            expedisi,
            resi
          },
          timeout: 3e4
        });
        v18Data = v18Check.data;
        if (!v18Data || !v18Data.success) {
          throw new Error(
            v18Data?.pesan || "Gagal melacak resi. Pastikan nomor resi dan kurir sudah sesuai."
          );
        }
      }
      let summaryData = {};
      if (useV17 && v17Data) {
        summaryData = {
          resi: v17Data.resi || resi,
          courier: (v17Data.courier || expedisi).toUpperCase(),
          status: v17Data.status || "DALAM PROSES",
          service: "-",
          receiver: "-",
          history: v17Data.history || []
        };
      } else if (v18Data) {
        const details = v18Data.details || {};
        summaryData = {
          resi: v18Data.resi || resi,
          courier: (v18Data.expedisi || expedisi).toUpperCase(),
          status: v18Data.status || "DALAM PENGIRIMAN",
          service: details.service_code || "-",
          receiver: details.receiver_name || "-",
          history: v18Data.history || []
        };
      }
      const html = generateResiCanvasHtml(summaryData);
      const { url: canvasUrl, buffer: canvasBuffer } = await renderHtmlToImage(html);
      let historyStr = "";
      if (Array.isArray(summaryData.history) && summaryData.history.length > 0) {
        historyStr = summaryData.history
          .map(h => {
            const time = h.datetime || h.waktu || "-";
            const desc = h.description || h.keterangan || "";
            const loc = h.tempat ? ` (${h.tempat})` : "";
            return `• [${time}] ${desc}${loc}`;
          })
          .join("\n");
      }
      const bodyText =
        `– *C E K  R E S I*\n\n` +
        `┌ ◦ *Waybill* : ${summaryData.resi}\n` +
        `│ ◦ *Courier* : ${summaryData.courier}\n` +
        `│ ◦ *Service* : ${summaryData.service}\n` +
        `│ ◦ *Receiver* : ${summaryData.receiver}\n` +
        `└ ◦ *Status* : ${summaryData.status}\n\n` +
        (historyStr ? `*Riwayat Perjalanan:*\n${historyStr}\n\n` : "") +
        `${footer}`;
      const buttons = [
        {
          name: "cta_copy",
          display_text: "📄 Salin No. Resi",
          copy_code: String(summaryData.resi)
        }
      ];
      if (canvasUrl) {
        buttons.push({
          name: "cta_url",
          display_text: "🖼️ Download Tracking Card",
          url: canvasUrl
        });
      }
      if (typeof ctx.send.cta === "function") {
        await ctx.send.cta(bodyText, `_Tracking Update_`, buttons, {
          media: canvasUrl || null,
          quoted: msg
        });
      } else if (canvasBuffer) {
        await ctx.send.to(
          targetJid,
          {
            image: canvasBuffer,
            caption: bodyText
          },
          {
            quoted: msg
          }
        );
      } else {
        await ctx.send.to(
          targetJid,
          {
            text: bodyText
          },
          {
            quoted: msg
          }
        );
      }
      await ctx.react("✅");
    } catch (error) {
      await ctx.react("❌");
      const errMsg = error.response?.data?.message || error.response?.data?.pesan || error.message;
      ctx.reply(
        `– *E R R O R*\n\n┌ ◦ *Info* : ${errMsg}\n└ ◦ *Command* : ${ctx.command || "resi"}\n\n${footer}`
      );
    }
  }
};
