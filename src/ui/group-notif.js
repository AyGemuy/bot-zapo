// Notifikasi event grup (welcome/leave/promote/demote): template bawaan, kartu gambar, dan pengiriman CTA.
import axios from "axios";

import * as serialize from "@/client/serialize.js";
import { app } from "@/core/state.js";
import { renderCard } from "@/media/card-ffmpeg.js";

import { autobind } from "@/helper/autobind.js";
/** group-notif: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class GroupNotifService {
  constructor() {
    autobind(this, ["tidyMentions", "mkNotif", "welcomeCard", "ctaMsg"]);
  }

  tidyMentions(list = []) {
    if (!Array.isArray(list)) return [];
    return list
      .filter(Boolean)
      .map(j => serialize.decodeJid(String(j).trim()))
      .filter(j => {
        if (j.includes("@lid") || !j.endsWith("@s.whatsapp.net")) return false;
        const num = j.split("@")[0].replaceAll(/\D/g, "");
        return num.length >= 7 && num.length <= 16;
      });
  }

  mkNotif(action, userNum, groupName, totalMember, actorTag = "Admin") {
    if (action === "add") {
      return {
        title: "–  W E L C O M E",
        subtitle: `Member Baru di ${groupName}`,
        canvasTitle: "WELCOME",
        cardStatus: "ACTIVE",
        canvasMessage: "Selamat datang & semoga betah!",
        usertype: "Member",
        bodyText: `Halo @${userNum}, selamat datang di *${groupName}*.\n\n┌  ◦  *User* : @${userNum}\n│  ◦  *Members* : ${totalMember} Anggota\n└  ◦  *Group* : ${groupName}\n\n“ Patuhi tata tertib yang berlaku dan semoga betah di grup ini. ”`,
        buttons: [
          {
            name: "quick_reply",
            display_text: "Menu",
            id: ".menu"
          },
          {
            name: "quick_reply",
            display_text: "Rules",
            id: ".rules"
          }
        ]
      };
    }
    if (action === "remove") {
      return {
        title: "–  G O O D B Y E",
        subtitle: "Pemberitahuan Keluar",
        canvasTitle: "GOODBYE",
        cardStatus: "LEFT",
        canvasMessage: "Sampai jumpa & terima kasih!",
        usertype: "Ex-Member",
        bodyText: `Selamat tinggal @${userNum}, telah keluar dari *${groupName}*.\n\n┌  ◦  *User* : @${userNum}\n└  ◦  *Sisa Member* : ${totalMember} Anggota\n\n“ Terima kasih telah menjadi bagian dari grup ini. ”`,
        buttons: [
          {
            name: "quick_reply",
            display_text: "Sayonara",
            id: "sayonara"
          }
        ]
      };
    }
    if (action === "promote") {
      return {
        title: "–  P R O M O T E",
        subtitle: `Promosi Admin di ${groupName}`,
        canvasTitle: "PROMOTED",
        cardStatus: "ADMIN",
        canvasMessage: "Selamat atas jabatan barunya!",
        usertype: "Admin",
        bodyText: `Selamat kepada @${userNum}, sekarang resmi menjadi admin di grup *${groupName}*.\n\n┌  ◦  *User* : @${userNum}\n│  ◦  *Action By* : ${actorTag}\n└  ◦  *Group* : ${groupName}`,
        buttons: [
          {
            name: "quick_reply",
            display_text: "Admin Menu",
            id: ".adminmenu"
          }
        ]
      };
    }
    if (action === "demote") {
      return {
        title: "–  D E M O T E",
        subtitle: `Pencabutan Jabatan Admin`,
        canvasTitle: "DEMOTED",
        cardStatus: "MEMBER",
        canvasMessage: "Pencabutan wewenang admin grup.",
        usertype: "Member",
        bodyText: `Pemberitahuan untuk @${userNum}, status admin kamu telah dicabut di grup *${groupName}*.\n\n┌  ◦  *User* : @${userNum}\n│  ◦  *Action By* : ${actorTag}\n└  ◦  *Group* : ${groupName}`,
        buttons: [
          {
            name: "quick_reply",
            display_text: "Menu Utama",
            id: ".menu"
          }
        ]
      };
    }
    return null;
  }

  async welcomeCard(params) {
    try {
      const baseApi = (app.config?.api?.wudysoft ?? "").replace(/\/+$/, "");
      const selectedModel = params.model ?? Math.floor(Math.random() * 17) + 1;
      const uniqueUserId =
        params.userid || `UID-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      const payload = {
        group_avatar: params.group_avatar || "https://files.catbox.moe/g2e6i5.jpg",
        group_name: String(params.group_name || "WhatsApp Group"),
        status_dot: String(params.status_dot || "On"),
        avatar: params.avatar || "https://files.catbox.moe/8ugr9a.jpg",
        status: String(params.status || "ACTIVE"),
        userid: uniqueUserId,
        usertype: String(params.usertype || "netizen"),
        title: String(params.title || "Welcome"),
        username: String(params.username || "User"),
        message: String(params.message || "Welcome to this server!"),
        foot_up: String(params.foot_up || "Terhubung ke Jaringan WhatsApp"),
        foot_end: String(
          params.foot_end ||
            `Hak Cipta © ${new Date().getFullYear()}, ${app.config?.name || "Cyberdyne Systems"}`
        ),
        model: Number(selectedModel)
      };
      try {
        const response = await axios.post(`${baseApi}/api/maker/welcome/v1`, payload, {
          responseType: "arraybuffer",
          headers: { "Content-Type": "application/json" },
          timeout: 6e3,
          __cardFallback: true // cadangan ditangani di sini (ffmpeg), bukan oleh interceptor
        });
        const buf = Buffer.from(response.data ?? []);
        if (buf.length > 512 && [137, 255, 82].includes(buf[0])) return buf;
        throw new Error("balasan bukan gambar");
      } catch (e) {
        console.warn(`[ CARD ] welcome: bot-zapo gagal (${e.message}) → ffmpeg lokal`);
      }
      return await renderCard({
        title: payload.title,
        username: payload.username,
        message: payload.message,
        group: payload.group_name,
        footer: payload.foot_end,
        avatar: payload.avatar,
        background: payload.group_avatar
      });
    } catch (e) {
      console.warn("[ CARD ] kartu tidak dibuat:", e.message);
      return null;
    }
  }

  async ctaMsg(
    sock,
    jid,
    { title = "", subtitle = "", body = "", footer = "", media = null, buttons = [], mentions = [] }
  ) {
    const cleanJid = serialize.decodeJid(jid);
    const safeMentions = this.tidyMentions(mentions);
    try {
      const btn = new serialize.Button(sock);
      if (title) btn.setTitle(title);
      if (subtitle) btn.setSubtitle(subtitle);
      if (body) btn.setBody(body);
      if (footer) btn.setFooter(footer);
      if (media) btn.setImage(media);
      serialize.applyButtons(btn, buttons);
      if (safeMentions.length > 0) {
        btn.setContextInfo({
          mentionedJid: safeMentions
        });
      }
      return await btn.send(cleanJid, {
        mentions: safeMentions
      });
    } catch {
      return await serialize
        .sendSafe(sock, cleanJid, {
          text: `–  *${title}*\n\n${body}\n\n_${footer}_`.trim(),
          mentions: safeMentions
        })
        .catch(() => {});
    }
  }
}
const groupNotifService = new GroupNotifService();
const tidyMentions = groupNotifService.tidyMentions;
const mkNotif = groupNotifService.mkNotif;
const welcomeCard = groupNotifService.welcomeCard;
const ctaMsg = groupNotifService.ctaMsg;

export { tidyMentions, mkNotif, welcomeCard, ctaMsg };

export { groupNotifService };
