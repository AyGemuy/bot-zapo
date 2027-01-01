import axios from "axios";

import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";

function getAccuWeatherIconUrl(iconNum) {
  if (!iconNum) return "https://developer.accuweather.com/sites/default/files/01-s.png";
  return `https://developer.accuweather.com/sites/default/files/${String(iconNum).padStart(2, "0")}-s.png`;
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
async function sendCTA(
  sock,
  ctx,
  targetId,
  { text, footer, buttons = [], image = null, quoted = null, mentions = [] }
) {
  const botName = app.config?.name || "bot-zapo";
  const finalFooter = footer || `${botName} • AccuWeather Report`;
  const formattedButtons = buttons.map(b => {
    if (b.buttonParamsJson) return b;
    if (b.name === "cta_url" || b.url) {
      return {
        name: "cta_url",
        buttonParamsJson: JSON.stringify({
          display_text: b.display_text || b.text || "Buka Tautan",
          url: b.url || ""
        })
      };
    }
    if (b.type === "list" || b.name === "single_select" || b.sections) {
      return {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: b.title || "PILIHAN PRAKIRAAN",
          sections: b.sections || []
        })
      };
    }
    return {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: b.display_text || b.text || "Pilih",
        id: b.id || b.command || ""
      })
    };
  });
  const destJid = targetId || ctx?.id;
  const options = {
    jid: destJid,
    to: destJid,
    image: image || undefined,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 1,
        divider_indices: [1],
        list_title: `${botName} • AccuWeather`,
        button_title: "Menu Cuaca"
      }
    },
    contextInfo: {
      forwardingScore: 999,
      isForwarded: true,
      mentionedJid: mentions || []
    },
    quoted: quoted || undefined
  };
  return await ctx.send.cta(text, finalFooter, formattedButtons, options);
}

function generateWeatherHTML(viewMode, data) {
  const loc = data.location;
  const curr = data.current?.[0] || {};
  const cityName = `${loc.localized_name}, ${loc.administrative_area?.localized_name || loc.country?.localized_name || ""}`;
  const iconUrl = getAccuWeatherIconUrl(curr.weather_icon || 1);
  const baseHead = `
    <style>
      :root {
        --bg-dark: #07090e;
        --glass-surface: rgba(255, 255, 255, 0.035);
        --glass-border: rgba(255, 255, 255, 0.12);
        --glass-specular: inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -1px 2px rgba(0, 0, 0, 0.5);
      }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      html, body {
        width: 900px;
        height: auto;
        background-color: var(--bg-dark);
        font-family: 'Segoe UI', Roboto, sans-serif;
        color: #fff;
        display: flex;
        justify-content: center;
        align-items: flex-start;
      }
      .canvas-wrapper {
        width: 900px;
        min-height: 520px;
        padding: 24px 24px 34px 24px;
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;
        background: radial-gradient(circle at 50% 20%, #101a2d 0%, #07090e 100%);
        overflow: hidden;
      }
      .ambient-blob {
        position: absolute;
        border-radius: 50%;
        filter: blur(80px);
        opacity: 0.35;
        pointer-events: none;
        z-index: 1;
      }
      .blob-1 { width: 340px; height: 340px; background: radial-gradient(circle, #0070f3, #00dfd8); top: 10px; left: 10px; }
      .blob-2 { width: 380px; height: 380px; background: radial-gradient(circle, #7928ca, #ff0080); bottom: 10px; right: 10px; }
      
      .header-capsule {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 20px;
        background: var(--glass-surface);
        border: 1px solid var(--glass-border);
        border-radius: 18px;
        backdrop-filter: blur(15px);
        box-shadow: 0 8px 20px rgba(0,0,0,0.5), var(--glass-specular);
        margin-bottom: 20px;
        z-index: 10;
      }
      .city-title {
        font-size: 18px;
        font-weight: 800;
        color: #f1f5f9;
        letter-spacing: 1px;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .badge-mode {
        font-size: 11px;
        font-weight: 900;
        background: linear-gradient(135deg, #00f2fe, #4facfe);
        color: #07090e;
        padding: 4px 12px;
        border-radius: 9999px;
        letter-spacing: 0.8px;
      }
      /* tampilan datar: tanpa blur/kaca/gradien/glow, kontras jelas */
      :root { --bg-dark: #1b1f26; --glass-surface: #242a33; --glass-border: #343b46; --glass-specular: none; }
      html, body, .canvas-wrapper { background: #1b1f26 !important; }
      .canvas-wrapper { min-height: 0 !important; }
      .ambient-blob { display: none !important; }
      * { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; box-shadow: none !important; text-shadow: none !important; filter: none !important; }
      .temp-value { background: none !important; -webkit-text-fill-color: #fff !important; color: #fff !important; letter-spacing: 0 !important; }
      .badge-mode { background: #343b46 !important; color: #dde3ea !important; }
      .metric-value { color: #fff !important; }
    </style>
  `;
  if (viewMode === "hourly") {
    let hourlyRows = "";
    (data.hourly || []).slice(0, 7).forEach(h => {
      const timeStr = h.date_time?.slice(11, 16) || "--:--";
      const icon = getAccuWeatherIconUrl(h.weather_icon || 1);
      hourlyRows += `
        <div class="hourly-pod">
          <span class="h-time">${timeStr}</span>
          <img src="${icon}" class="h-icon" alt="" />
          <span class="h-temp">${h.temperature?.value}°C</span>
          <span class="h-phrase">${h.icon_phrase || "-"}</span>
          <span class="h-rain">🌧️ ${h.precipitation_probability}%</span>
        </div>
      `;
    });
    return htmlFile("info/cuaca", { baseHead, cityName, hourlyRows });
  }
  if (viewMode === "daily") {
    let dailyRows = "";
    (data.daily?.daily_forecasts || []).slice(0, 5).forEach(d => {
      const dateStr = d.date?.slice(0, 10) || "Tanggal";
      const icon = getAccuWeatherIconUrl(d.day?.icon || 1);
      dailyRows += `
        <div class="daily-item">
          <div class="daily-date">📅 <b>${dateStr}</b></div>
          <div class="daily-condition">
            <img src="${icon}" class="d-icon" alt="" />
            <span>${d.day?.short_phrase || "-"}</span>
          </div>
          <div class="daily-temp">
            <span class="temp-min">🔻 ${d.temperature?.minimum?.value}°C</span>
            <span class="temp-sep">~</span>
            <span class="temp-max">🔺 ${d.temperature?.maximum?.value}°C</span>
          </div>
        </div>
      `;
    });
    return htmlFile("info/cuaca-2", { baseHead, cityName, dailyRows });
  }
  if (viewMode === "index") {
    let indexCards = "";
    (data.indices || []).slice(0, 8).forEach(idx => {
      indexCards += `
        <div class="idx-card">
          <div class="idx-name">${idx.name}</div>
          <div class="idx-cat">${idx.category}</div>
          <div class="idx-desc">${idx.text || "-"}</div>
        </div>
      `;
    });
    return htmlFile("info/cuaca-3", { baseHead, cityName, indexCards });
  }
  const tempVal = curr.temperature?.metric?.value ?? "--";
  const realFeel = curr.real_feel_temperature?.metric?.value ?? tempVal;
  const humidity = curr.relative_humidity ?? "--";
  const windSpeed = curr.wind?.speed?.metric?.value ?? "--";
  const uvIdx = `${curr.u_v_index || 0} (${curr.u_v_index_text || "Aman"})`;
  const minuteCast = data.minute_cast?.summary?.phrase || "Kondisi presipitasi stabil saat ini.";
  return htmlFile("info/cuaca-4", { baseHead, cityName, tempVal, realFeel, curr, iconUrl, humidity, windSpeed, uvIdx, minuteCast });
}
export default {
  name: "cuaca",
  aliases: ["weather", "accuweather", "infocuaca"],
  description: "Informasi cuaca realtime, hourly, daily, & indeks dengan kartu gambar yang jelas",
  category: "Info",
  async execute({ sock, ctx, msg }) {
    const rawText = (ctx.args || []).join(" ").trim();
    const prefix = ctx.prefix || ".";
    const isHourly = /--hourly|--jam/i.test(rawText);
    const isDaily = /--daily|--harian|--forecast/i.test(rawText);
    const isIndex = /--index|--aktivitas|--kesehatan/i.test(rawText);
    const cityQuery = rawText
      .replaceAll(/--(hourly|jam|daily|harian|forecast|index|aktivitas|kesehatan)/gi, "")
      .trim();
    if (!cityQuery) {
      return ctx.reply(
        `🌤️ Masukkan nama kota!\nContoh: \`${prefix}cuaca Bandung\` atau \`${prefix}cuaca Jakarta --hourly\``
      );
    }
    try {
      await ctx.react("⏳");
      const res = await axios.post(`${app.config?.api?.wudysoft}/api/info/cuaca/accu-weather`, {
        query: cityQuery
      });
      const data = res.data;
      if (!data?.location || !data.current?.length) {
        await ctx.react("❌");
        return ctx.fail(`Informasi cuaca untuk kota *${cityQuery}* tidak ditemukan.`);
      }
      const loc = data.location;
      const curr = data.current[0];
      const cityName = `${loc.localized_name}, ${loc.administrative_area?.localized_name || ""}`;
      let viewMode = "current";
      let captionTitle = "CUACA REALTIME";
      if (isHourly) {
        viewMode = "hourly";
        captionTitle = "PRAKIRAAN TIAP JAM";
      } else if (isDaily) {
        viewMode = "daily";
        captionTitle = "PRAKIRAAN 5 HARI";
      } else if (isIndex) {
        viewMode = "index";
        captionTitle = "INDEKS KESEHATAN & AKTIVITAS";
      }
      const htmlContent = generateWeatherHTML(viewMode, data);
      const { buffer: imgBuffer } = await renderHtmlToImage(htmlContent);
      const bodyText =
        `🌤️ *ACCUWEATHER REPORT: ${cityName.toUpperCase()}*\n\n` +
        `• 📊 *Tampilan:* ${captionTitle}\n` +
        `• 🌡️ *Suhu Saat Ini:* ${curr.temperature?.metric?.value || "-"}°C (Terasa: ${curr.real_feel_temperature?.metric?.value || "-"}°C)\n` +
        `• 🌤️ *Kondisi:* ${curr.weather_text || "-"}\n\n` +
        `_Pilih detail prakiraan lainnya melalui tombol menu di bawah:_`;
      const actionRows = [
        {
          title: "🌤️ Cuaca Realtime",
          id: `${prefix}cuaca ${cityQuery}`,
          description: "Lihat kondisi cuaca saat ini"
        },
        {
          title: "⏱️ Prakiraan Tiap Jam",
          id: `${prefix}cuaca ${cityQuery} --hourly`,
          description: "Prakiraan 7 jam ke depan"
        },
        {
          title: "📅 Prakiraan 5 Hari",
          id: `${prefix}cuaca ${cityQuery} --daily`,
          description: "Prakiraan suhu & cuaca 5 hari"
        },
        {
          title: "🏃 Indeks Aktivitas",
          id: `${prefix}cuaca ${cityQuery} --index`,
          description: "Indeks kesehatan, UV & olahraga"
        }
      ];
      const buttons = [
        {
          title: "📊 PILIH DETAIL PRAKIRAAN",
          sections: [
            {
              title: `Menu Cuaca (${loc.localized_name})`,
              rows: actionRows
            }
          ]
        }
      ];
      if (curr.link) {
        buttons.push({
          text: "🌐 Buka di AccuWeather",
          url: curr.link
        });
      }
      await sendCTA(sock, ctx, ctx.id, {
        text: bodyText,
        buttons,
        image: imgBuffer,
        quoted: msg
      });
      await ctx.react("✅");
    } catch (e) {
      await ctx.react("❌");
      ctx.fail(`Gagal memuat data cuaca: ${e.message}`);
    }
  }
};
