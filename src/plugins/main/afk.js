import * as serialize from "@/client/serialize.js";
export default {
  name: "afk",
  aliases: ["away"],
  description: "Mengaktifkan mode AFK (Away From Keyboard) dengan alasan",
  category: "Main",
  example: ".afk Sedang makan / tidur",
  async execute({ sock, ctx, msg, app }) {
    let inputReason = (ctx.query || "").trim();
    if (!inputReason && ctx.quoted?.senderNumber) {
      inputReason = `Ada urusan dengan @${ctx.quoted.senderNumber}`;
    }
    const parsedReason = inputReason
      ? inputReason
          .replaceAll(/([0-9]{8,20})@s\.whatsapp\.net/gi, "@$1")
          .replaceAll(/(^|\s)([0-9]{8,20})(?=\s|$)/g, "$1@$2")
      : "Tanpa alasan";
    const reason = parsedReason;
    const userJid = ctx.userPhoneJid || ctx.sender;
    const senderNumber = ctx.senderNumber || serialize.extractNum(userJid);
    if (typeof db?.ensureUser === "function") {
      db.ensureUser(userJid, ctx.pushname || senderNumber);
    }
    const userObj = ctx.user || app.db?.user?.[userJid];
    if (userObj) {
      userObj.afk = {
        afkTime: Date.now(),
        reason
      };
    }
    if (typeof db?.write === "function") {
      db.write(app.db);
    }
    const prefix = typeof ctx.prefix === "string" ? ctx.prefix : ".";
    await ctx.react("💤").catch(() => {});
    const timeNow =
      new Date().toLocaleTimeString("id-ID", {
        timeZone: "Asia/Jakarta"
      }) + " WIB";
    const text = `–  *A F K*

Mode AFK (Away From Keyboard) berhasil diaktifkan.

┌  ◦  *User* : @${senderNumber}
│  ◦  *Reason* : ${reason}
└  ◦  *Time* : ${timeNow}

Sistem akan otomatis memberitahu siapa saja yang menandai kamu.`;
    const rawMentions = [
      userJid,
      `${senderNumber}@s.whatsapp.net`,
      ...(ctx.mentionedJid || []),
      ...(ctx.mentions || []),
      ...(ctx.quoted?.sender ? [ctx.quoted.sender] : []),
      ...serialize.parseMention(reason),
      ...serialize.parseMention(text)
    ];
    const cleanMentions = [
      ...new Set(
        rawMentions
          .filter(Boolean)
          .map(j => {
            let clean = serialize.decodeJid(String(j).trim());
            if (clean.endsWith("@lid") && app.caches.lidToPhone?.has(clean)) {
              clean = app.caches.lidToPhone.get(clean);
            }
            const num = clean.split("@")[0].replaceAll(/\D/g, "");
            return num.length >= 6 ? `${num}@s.whatsapp.net` : null;
          })
          .filter(Boolean)
      )
    ];
    sock.presenceSubscribe(ctx.chat).catch(() => {});
    if (userJid) sock.presenceSubscribe(userJid).catch(() => {});
    const afkButtons = [
      { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🔔 Saya Kembali", id: `${prefix}afk off` }) },
      { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "📋 Menu", id: `${prefix}menu` }) },
      { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "📡 All Menu", id: `${prefix}allmenu` }) }
    ];
    if (typeof ctx.send?.cta === "function") {
      try {
        return await ctx.send.cta(text, `${app.config?.name || "bot-zapo"} • Mode AFK`, afkButtons, {
          quoted: msg,
          contextInfo: { mentionedJid: cleanMentions }
        });
      } catch {}
    }
    return await ctx.reply(text, {
      quoted: msg,
      mentions: cleanMentions
    });
  }
};
