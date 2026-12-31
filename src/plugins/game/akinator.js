import axios from "axios";
import { lastSent } from "@/core/scope.js";

import { saveDB } from "@/helper/utils/util.js";

const API_URL = `${app.config?.api?.wudysoft}/api/game/akinator`;
const HEADERS = { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" };

async function akiPost(version, body) {
  try {
    const { data } = await axios.post(`${API_URL}/${version}`, body, { headers: HEADERS, timeout: 3e4 });
    return data;
  } catch (e) {
    const msg = e.response?.data?.error || e.response?.data?.message || e.message;
    throw new Error(String(msg));
  }
}

// bentuk balasan v4 ({ success, data: sesi }) disamakan dengan v1
function fromV4(res, fallbackId) {
  const d = res?.data;
  if (!res?.success || !d) throw new Error(res?.error || "balasan v4 tidak dikenali");
  return {
    id: d.id ?? d._id ?? d.key ?? fallbackId,
    step: Number(d.currentStep) || 0,
    question: d.question,
    progression: Number(d.progress) || 0,
    choices: Array.isArray(d.answers) ? d.answers.map((text, i) => ({ id: String(i), text })) : [],
    finished: Boolean(d.akiWin && d.guessed),
    name_proposition: d.guessed?.name,
    description_proposition: d.guessed?.description,
    photo: d.guessed?.photo,
    engine: "v4"
  };
}

/** v1 lebih dulu; bila gagal saat memulai, pakai v4. Sesi tetap di mesin yang sama sampai selesai. */
async function akiApi(body, engine) {
  if (engine === "v4") return fromV4(await akiPost("v4", body), body.id);
  if (engine === "v1") return akiPost("v1", body);
  let first;
  try {
    const data = await akiPost("v1", body);
    if (data?.id && data?.question) return { ...data, engine: "v1" };
    first = new Error(data?.error || data?.message || "balasan v1 tidak lengkap");
  } catch (e) {
    first = e;
  }
  try {
    const data = fromV4(await akiPost("v4", body));
    if (data.id && data.question) return data;
  } catch {}
  throw first;
}
const AKINATOR_AVATAR = "https://en.akinator.com/bundles/elokencesite/images/akitude_defaut.png";

function initDB(chatId = null) {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.akinator) app.db.akinator = {};
}

async function fetchMediaBuffer(url) {
  if (!url || typeof url !== "string" || !/^https?:\/\//i.test(url)) return null;
  try {
    const res = await axios.get(url, {
      responseType: "arraybuffer",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      },
      timeout: 15e3
    });
    if (res.data) return Buffer.from(res.data);
  } catch (err) {
    console.error("[Fetch Media Buffer Error]:", err.message);
  }
  return null;
}

function getAnswerId(input) {
  const text = String(input || "")
    .trim()
    .toLowerCase();
  if (["0", "iya", "ya", "yes", "y"].includes(text)) return "0";
  if (["1", "tidak", "bukan", "no", "t", "ga", "tidak"].includes(text)) return "1";
  if (["2", "tidak tahu", "tidak tau", "gatau", "gatahu", "dont know", "unknown"].includes(text))
    return "2";
  if (["3", "mungkin", "bisa jadi", "probably"].includes(text)) return "3";
  if (["4", "mungkin tidak", "kayaknya bukan", "probably not"].includes(text)) return "4";
  return null;
}
async function sendAkiQ(sock, ctx, chatId, session, quotedMsg, prefix = ".") {
  const botName = app.config?.name || "bot-zapo";
  const botFooter = app.config?.footer || `${botName} • Mini Games`;
  const choices =
    session.choices && session.choices.length > 0
      ? session.choices
      : [
          {
            id: "0",
            text: "Iya"
          },
          {
            id: "1",
            text: "Tidak"
          },
          {
            id: "2",
            text: "Tidak tahu"
          },
          {
            id: "3",
            text: "Mungkin"
          },
          {
            id: "4",
            text: "Mungkin tidak"
          }
        ];
  const choiceRows = choices.map(c => ({
    title: `[ ${c.id} ] ${c.text}`,
    id: `${prefix}akinator ${c.id}`,
    description: `Pilih opsi [${c.id}] : ${c.text}`
  }));
  const progressPercent = Math.min(Math.round(parseFloat(session.progression || 0)), 100);
  const choiceText = choices
    .map((c, idx) => {
      const isLast = idx === choices.length - 1;
      const branch = isLast ? "└" : "│";
      return `${branch}  ◦  *${c.id}.* ${c.text}`;
    })
    .join("\n");
  const bodyText = `–  *A K I N A T O R*

Pikirkan satu karakter/tokoh, dan jawab pertanyaan berikut.

–  *Q U E S T I O N*

┌  ◦  *Step* : #${(session.step || 0) + 1}
│  ◦  *Progress* : ${progressPercent}%
└  ◦  *Question* : ${session.question}

–  *O P T I O N S*

${choiceText}

Balas (reply) pesan ini dengan angka 0-4 atau gunakan tombol di bawah.`;
  const footerText = `${botFooter}`;
  const buttons = [
    {
      name: "single_select",
      buttonParamsJson: JSON.stringify({
        title: "🔮 PILIH JAWABAN",
        sections: [
          {
            title: `Pertanyaan #${(session.step || 0) + 1}`,
            rows: choiceRows
          }
        ]
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "👍 Iya",
        id: `${prefix}akinator 0`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "👎 Tidak",
        id: `${prefix}akinator 1`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🚪 Akhiri",
        id: `${prefix}akinator --end`
      })
    }
  ];
  const avatarBuffer = await fetchMediaBuffer(AKINATOR_AVATAR);
  let sentMsg = null;
  if (typeof ctx?.send?.cta === "function") {
    sentMsg = await ctx.send.cta(bodyText, footerText, buttons, {
      title: `✦ Akinator Genie • #${(session.step || 0) + 1} ✦`,
      subtitle: `Progress: ${progressPercent}%`,
      ...(avatarBuffer
        ? {
            media: avatarBuffer,
            mediaType: "image"
          }
        : {}),
      quoted: quotedMsg
    });
  } else {
    sentMsg = await ctx.send.to(
      chatId,
      {
        text: bodyText
      },
      {
        quoted: quotedMsg
      }
    );
  }
  if (sentMsg?.key?.id) {
    session.questionMsgId = sentMsg.key.id;
    session.questionMsgKey = sentMsg.key;
    saveDB();
  }
  return sentMsg;
}
export default {
  name: "akinator",
  aliases: ["aki", "tebakkarakter", "genie"],
  description: "Akinator Jin Jenius yang dapat menebak karakter/tokoh yang kamu pikirkan (Full DB)",
  category: "Game",
  limit: true,
  example: "akinator atau akinator 0 (untuk menjawab)",
  async before({ msg, sock, ctx }) {
    try {
      const chatId = ctx?.id || msg?.key?.remoteJid;
      if (!chatId) return;
      initDB();
      if (!app.db.akinator[chatId]) return;
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      const session = app.db.akinator[chatId];
      if (Date.now() > session.expireTime) {
        delete app.db.akinator[chatId];
        saveDB();
        return;
      }
      const quotedStanzaId =
        ctx?.quoted?.id || msg?.message?.extendedTextMessage?.contextInfo?.stanzaId;
      if (!quotedStanzaId || quotedStanzaId !== session.questionMsgId) {
        return;
      }
      const userText = (
        ctx?.text ||
        ctx?.query ||
        msg?.message?.conversation ||
        msg?.message?.extendedTextMessage?.text ||
        ""
      )
        .trim()
        .toLowerCase();
      if (userText.startsWith(`${ctx?.prefix || "."}akinator`)) return;
      const choiceId = getAnswerId(userText);
      if (choiceId === null) {
        if (typeof ctx?.react === "function") await ctx.react("❓");
        const invalidText = `–  *I N V A L I D*

Pilihan tidak valid. Ketik angka 0 sampai 4 (atau: ya, tidak, tidak tahu, mungkin, mungkin tidak).`;
        await ctx.send.to(
          chatId,
          {
            text: invalidText
          },
          {
            quoted: msg
          }
        );
        return true;
      }
      if (typeof ctx?.react === "function") await ctx.react("⏳");
      const data = await akiApi({ action: "step", id: session.id, answer: choiceId }, session.engine || "v1");
      if (data?.finished === true) {
        delete app.db.akinator[chatId];
        saveDB();
        const charName = data.name_proposition || "Karakter Tidak Diketahui";
        const charDesc = data.description_proposition || "-";
        const charPhoto = data.photo || "";
        const winMessage = `–  *A K I N A T O R*

Akinator telah menebak karakter yang kamu pikirkan!

–  *C H A R A C T E R*

┌  ◦  *Name* : ${charName}
│  ◦  *Desc* : ${charDesc}
└  ◦  *Steps* : ${data.step || session.step} Pertanyaan

Apakah tebakan Akinator tepat sasaran?`;
        const photoBuffer = await fetchMediaBuffer(charPhoto);
        if (photoBuffer) {
          await ctx.send.to(
            chatId,
            {
              image: photoBuffer,
              caption: winMessage
            },
            {
              quoted: msg
            }
          );
        } else {
          await ctx.send.to(
            chatId,
            {
              text: winMessage
            },
            {
              quoted: msg
            }
          );
        }
        if (typeof ctx?.react === "function") await ctx.react("🧞‍♂️");
        return true;
      }
      if (data?.question) {
        session.step = data.step;
        session.question = data.question;
        session.progression = data.progression;
        session.choices = data.choices || session.choices;
        session.expireTime = Date.now() + 180 * 1e3;
        saveDB();
        setTimeout(async () => {
          initDB();
          if (app.db.akinator[chatId] && Date.now() >= app.db.akinator[chatId].expireTime) {
            delete app.db.akinator[chatId];
            saveDB();
            const timeoutText = `–  *T I M E  O U T*

Waktu bermain Akinator telah habis karena tidak ada respon.`;
            await ctx.send.to(
              chatId,
              {
                text: timeoutText
              },
              { quoted: lastSent() }
            );
          }
        }, 180 * 1e3);
        await sendAkiQ(sock, ctx, chatId, session, msg, ctx?.prefix || ".");
        if (typeof ctx?.react === "function") await ctx.react("✨");
        return true;
      }
    } catch (e) {
      console.error("[AKINATOR BEFORE ERROR]:", e.message);
      await ctx.reply(`Akinator gagal memproses jawaban: ${e.message}. Balas soalnya lagi, atau ketik ${ctx.prefix || "."}akinator --end`).catch(() => {});
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const rawText = (ctx.query ?? ctx.text ?? "").trim().toLowerCase();
      const prefix = ctx.prefix || ".";
      const chatId = ctx.id;
      const botName = app.config?.name || "bot-zapo";
      const botFooter = app.config?.footer || `${botName} • Mini Games`;
      initDB();
      if (
        rawText.includes("--end") ||
        rawText.includes("--batal") ||
        rawText.includes("--reset") ||
        rawText.includes("nyerah") ||
        rawText.includes("stop")
      ) {
        if (app.db.akinator[chatId]) {
          delete app.db.akinator[chatId];
          saveDB();
          const surrenderMsg = `–  *S U R R E N D E R*

Permainan Akinator telah dihentikan.`;
          return await ctx.send.to(
            chatId,
            {
              text: surrenderMsg
            },
            {
              quoted: msg
            }
          );
        }
        return ctx.fail("Tidak ada sesi permainan Akinator yang sedang aktif.");
      }
      const choiceId = getAnswerId(rawText);
      if (app.db.akinator[chatId] && choiceId !== null) {
        await ctx.react("⏳");
        const session = app.db.akinator[chatId];
        const data = await akiApi({ action: "step", id: session.id, answer: choiceId }, session.engine || "v1");
        if (data?.finished === true) {
          delete app.db.akinator[chatId];
          saveDB();
          const charName = data.name_proposition || "Karakter";
          const charDesc = data.description_proposition || "-";
          const charPhoto = data.photo || "";
          const winMessage = `–  *A K I N A T O R*

Akinator telah menebak karakter yang kamu pikirkan!

–  *C H A R A C T E R*

┌  ◦  *Name* : ${charName}
│  ◦  *Desc* : ${charDesc}
└  ◦  *Steps* : ${data.step || session.step} Pertanyaan

Apakah tebakan Akinator tepat sasaran?`;
          const photoBuffer = await fetchMediaBuffer(charPhoto);
          if (photoBuffer) {
            await ctx.send.to(
              chatId,
              {
                image: photoBuffer,
                caption: winMessage
              },
              {
                quoted: msg
              }
            );
          } else {
            await ctx.send.to(
              chatId,
              {
                text: winMessage
              },
              {
                quoted: msg
              }
            );
          }
          await ctx.react("🎉");
          return;
        }
        if (data?.question) {
          session.step = data.step;
          session.question = data.question;
          session.progression = data.progression;
          session.choices = data.choices || session.choices;
          session.expireTime = Date.now() + 180 * 1e3;
          saveDB();
          setTimeout(async () => {
            initDB();
            if (app.db.akinator[chatId] && Date.now() >= app.db.akinator[chatId].expireTime) {
              delete app.db.akinator[chatId];
              saveDB();
              const timeoutText = `–  *T I M E  O U T*

Waktu bermain Akinator telah habis karena tidak ada respon.`;
              await ctx.send.to(
                chatId,
                {
                  text: timeoutText
                },
                { quoted: lastSent() }
              );
            }
          }, 180 * 1e3);
          await sendAkiQ(sock, ctx, chatId, session, msg, prefix);
          await ctx.react("✅");
          return;
        }
      }
      if (app.db.akinator[chatId]) {
        const session = app.db.akinator[chatId];
        const warningBody = `–  *A C T I V E  G A M E*

Masih ada sesi Akinator yang sedang berlangsung.

┌  ◦  *Step* : #${(session.step || 0) + 1}
└  ◦  *Question* : ${session.question}

Balas (reply) pesan soal dengan angka 0-4 atau gunakan tombol di bawah.`;
        const warningButtons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "👍 Iya",
              id: `${prefix}akinator 0`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "👎 Tidak",
              id: `${prefix}akinator 1`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🚪 Akhiri Game",
              id: `${prefix}akinator --end`
            })
          }
        ];
        return await ctx.send.cta(warningBody, botFooter, warningButtons, {
          title: `✦ Akinator Active • #${(session.step || 0) + 1} ✦`,
          quoted: msg
        });
      }
      await ctx.react("⏳");
      const data = await akiApi({ action: "start" }).catch(e => ({ error: e.message }));
      if (!data?.id || !data?.question) {
        await ctx.react("❌");
        return ctx.fail(
          `Sumber Akinator sedang tidak bisa diakses${data?.error ? ` (${data.error})` : ""}. Coba lagi nanti, atau mainkan ${prefix}tebak.`
        );
      }
      const TIMEOUT_SECONDS = 180;
      app.db.akinator[chatId] = {
        id: data.id,
        engine: data.engine,
        step: data.step || 0,
        question: data.question,
        progression: data.progression || 0,
        choices: data.choices || [],
        questionMsgId: null,
        questionMsgKey: null,
        expireTime: Date.now() + TIMEOUT_SECONDS * 1e3
      };
      saveDB();
      setTimeout(async () => {
        initDB();
        if (app.db.akinator[chatId] && Date.now() >= app.db.akinator[chatId].expireTime) {
          delete app.db.akinator[chatId];
          saveDB();
          const timeoutText = `–  *T I M E  O U T*

Waktu bermain Akinator telah habis karena tidak ada aktivitas.`;
          await ctx.send.to(
            chatId,
            {
              text: timeoutText
            },
            { quoted: lastSent() }
          );
        }
      }, TIMEOUT_SECONDS * 1e3);
      await sendAkiQ(sock, ctx, chatId, app.db.akinator[chatId], msg, prefix);
      await ctx.react("🧞‍♂️");
    } catch (error) {
      console.error("[Akinator Execute Error]:", error);
      await ctx.react("❌");
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (typeof error.response?.data === "string" ? error.response.data : null) ||
        error.message;
      ctx.fail(`Akinator Error: ${errMsg}`);
    }
  }
};
