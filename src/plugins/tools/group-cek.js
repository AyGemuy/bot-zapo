import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";
function formatDate(timestamp) {
  if (!timestamp) return "-";
  return new Date(Number(timestamp) * 1e3).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function escapeHTML(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function generateGroupCardHTML({
  subject,
  groupId,
  ownerNumber,
  creationDate,
  memberCount,
  adminCount,
  isAnnounce,
  isRestrict,
  isCommunity,
  desc,
  groupPic
}) {
  const cleanSubject = escapeHTML(subject);
  const cleanDesc = escapeHTML(desc.slice(0, 320) + (desc.length > 320 ? "..." : ""));
  return htmlFile("tools/group-cek", { groupPic, cleanSubject, groupId, isCommunity, memberCount, adminCount, ownerNumber, creationDate, isAnnounce, isRestrict, cleanDesc });
}
async function sendCTA(
  sock,
  ctx,
  targetId,
  { text, footer, buttons = [], image = null, quoted = null, mentions = [] }
) {
  const botName = app.config?.name || "bot-zapo";
  const finalFooter = footer || `${botName} • Group Inspector`;
  const formattedButtons = buttons.map(b => {
    if (b.buttonParamsJson) return b;
    if (b.name === "cta_url") {
      return {
        name: "cta_url",
        buttonParamsJson: JSON.stringify({
          display_text: b.display_text || b.text || "Buka Tautan",
          url: b.url || ""
        })
      };
    }
    if (b.name === "cta_copy") {
      return {
        name: "cta_copy",
        buttonParamsJson: JSON.stringify({
          display_text: b.display_text || b.text || "Salin",
          copy_code: b.copy_code || ""
        })
      };
    }
    return {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: b.display_text || b.text || "Klik",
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
        list_title: `${botName} • Group Actions`,
        button_title: "Menu Aksi"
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
export default {
  name: "cekgc",
  aliases: ["checkgc", "inspectgc", "infogc", "cekgroup", "inspect"],
  description: "Periksa detail dan informasi grup WhatsApp dengan visual Liquid Glass Dark",
  category: "Tools",
  limit: true,
  example: "inspect (di grup) atau inspect https://chat.whatsapp.com/xxx",
  async execute({ sock, ctx, msg }) {
    try {
      await ctx.react("⏳");
      const prefix = ctx.prefix || ".";
      const queryText = (ctx.query || ctx.args?.join(" ") || "").trim();
      const quotedText = (ctx.quoted?.text || "").trim();
      const combinedText = `${queryText} ${quotedText}`.trim();
      let target = "";
      let inviteCode = "";
      let inviteLink = "";
      const match = combinedText.match(/chat\.whatsapp\.com\/([0-9A-Za-z]{20,24})/i);
      if (match) {
        inviteCode = match[1];
        inviteLink = `https://chat.whatsapp.com/${inviteCode}`;
        target = inviteLink;
      } else if (queryText.endsWith("@g.us")) {
        target = queryText;
      } else if (
        ctx.isGroup ||
        ctx.group ||
        ctx.chat?.endsWith("@g.us") ||
        ctx.id?.endsWith("@g.us")
      ) {
        target = ctx.chat || ctx.id;
      }
      if (!target) {
        await ctx.react("❌");
        return ctx.reply(
          `❌ Masukkan link grup WhatsApp atau gunakan perintah ini langsung di dalam grup!\n\n` +
            `👉 *Contoh Link:* \`${prefix}inspect https://chat.whatsapp.com/xxx\`\n` +
            `👉 *Di Dalam Grup:* Cukup ketik \`${prefix}inspect\`\n` +
            `👉 *Reply Link:* Balas pesan berisi link lalu ketik \`${prefix}inspect\``
        );
      }
      let groupInfo = null;
      if (inviteCode) {
        groupInfo = await sock.groupGetInviteInfo(inviteCode).catch(() => {
          throw new Error("Tautan grup telah kedaluwarsa, direset, atau tidak valid.");
        });
      } else if (target.endsWith("@g.us")) {
        groupInfo = await sock.groupMetadata(target).catch(() => {
          throw new Error(
            "Gagal mengambil metadata grup atau bot tidak berada di dalam grup tersebut."
          );
        });
        try {
          const code = await sock.groupInviteCode(target);
          if (code) inviteLink = `https://chat.whatsapp.com/${code}`;
        } catch {
          inviteLink =
            groupInfo.desc?.match(/https:\/\/chat\.whatsapp\.com\/([0-9A-Za-z]{20,24})/i)?.[0] ||
            "";
        }
      }
      if (!groupInfo) {
        await ctx.react("❌");
        return ctx.fail("Gagal mendapatkan informasi grup.");
      }
      const groupId = groupInfo.id || target || "-";
      const subject = groupInfo.subject || "Grup WhatsApp";
      const rawOwner =
        groupInfo.ownerPn ||
        groupInfo.owner ||
        groupInfo.subjectOwnerPn ||
        groupInfo.subjectOwner ||
        "-";
      const ownerNumber = rawOwner !== "-" ? rawOwner.split("@")[0].split(":")[0] : "-";
      const creationDate = formatDate(groupInfo.creation);
      const memberCount = groupInfo.size || groupInfo.participants?.length || 0;
      let adminCount = "-";
      if (Array.isArray(groupInfo.participants)) {
        adminCount = groupInfo.participants.filter(p => p.admin).length;
      }
      const isAnnounce = groupInfo.announce ? "🔒 Hanya Admin" : "🔓 Semua Peserta";
      const isRestrict = groupInfo.restrict ? "🔒 Hanya Admin" : "🔓 Semua Peserta";
      const isCommunity = groupInfo.isCommunity
        ? "🏢 Induk Komunitas"
        : groupInfo.linkedParent
          ? "👥 Sub-Komunitas"
          : "Regular Group";
      const desc = groupInfo.desc || "Tidak ada deskripsi yang disetel.";
      const mentions = [];
      if (ownerNumber !== "-" && /^\d+$/.test(ownerNumber)) {
        mentions.push(`${ownerNumber}@s.whatsapp.net`);
      }
      let groupPic = app.config?.media?.banner1 || "https://files.catbox.moe/g2e6i5.jpg";
      try {
        if (groupId !== "-") {
          groupPic = await sock.profilePictureUrl(groupId, "image");
        }
      } catch {}
      const htmlContent = generateGroupCardHTML({
        subject,
        groupId,
        ownerNumber,
        creationDate,
        memberCount,
        adminCount,
        isAnnounce,
        isRestrict,
        isCommunity,
        desc,
        groupPic
      });
      const { buffer: imgBuffer } = await renderHtmlToImage(htmlContent);
      const bodyText =
        `🏷️ *WHATSAPP GROUP INSPECTOR*\n\n` +
        `• 📌 *Nama:* ${subject}\n` +
        `• 🆔 *ID:* \`${groupId}\`\n` +
        `• 👑 *Owner:* ${ownerNumber !== "-" ? `@${ownerNumber}` : "-"}\n` +
        `• 👥 *Anggota:* ${memberCount} Member (${adminCount} Admin)\n\n` +
        `_Detail selengkapnya tercantum pada kartu visual di atas._`;
      const buttons = [];
      if (inviteLink) {
        buttons.push({
          name: "cta_url",
          display_text: "🔗 Buka / Gabung Grup",
          url: inviteLink
        });
        buttons.push({
          name: "cta_copy",
          display_text: "📋 Salin Link Grup",
          copy_code: inviteLink
        });
      }
      buttons.push({
        name: "cta_copy",
        display_text: "🆔 Salin ID Grup",
        copy_code: groupId
      });
      buttons.push({
        name: "quick_reply",
        display_text: "🔍 Cari Grup Lain",
        id: `${prefix}gcsearch`
      });
      await sendCTA(sock, ctx, ctx.id, {
        text: bodyText,
        buttons,
        image: imgBuffer || groupPic,
        mentions,
        quoted: msg
      });
      await ctx.react("✅");
    } catch (error) {
      await ctx.react("❌");
      ctx.fail(`Cek Group Gagal: ${error.message}`);
    }
  }
};
