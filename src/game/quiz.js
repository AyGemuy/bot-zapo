// Mesin kuis tebak-tebakan bersama: ambil soal → kirim (teks/gambar/audio) → jawab dengan reply → hadiah.
//   .<game>            soal baru            .<game> --clue     petunjuk
//   .<game> --nyerah   menyerah             (atau reply "clue" / "nyerah" pada soal)
// Data API dibaca longgar (bentuk respons tiap endpoint berbeda). Bila jawaban tak bisa dikenali, soal TIDAK
// dikirim supaya kunci jawaban tidak pernah bocor.
import http from "@/core/http.js";
import { apiBase } from "@/render/api-base.js";
import { gainExp, gainMoney } from "@/rpg/core.js";
import { saveDB } from "@/helper/utils/util.js";
import similarity from "@/helper/similarity.js";

const TIME = 90e3;
const sessions = new Map(); // chat -> { game, answers, show, hint, ids, timer, ... }

const KEYS = {
  answer: ["jawaban", "answer", "correct_answer", "correctanswer", "correct", "jwb", "kunci", "nama", "name"],
  question: ["soal", "question", "pertanyaan", "tebakan", "clue_text", "quiz", "lirik", "kalimat", "kata", "text", "emoji"],
  image: ["image", "img", "logo", "flag", "bendera", "foto", "photo", "picture", "gambar", "thumbnail"],
  audio: ["audio", "suara", "voice", "mp3"],
  hint: ["hint", "clue", "petunjuk", "deskripsi", "bantuan"]
};
const isUrl = v => typeof v === "string" && /^https?:\/\/\S+$/i.test(v);
const isText = v => (typeof v === "string" && v.trim() !== "" && !isUrl(v)) || typeof v === "number";
const low = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.toLowerCase(), v]));

/** Objek pertama (bisa bersarang / dalam array) yang punya kunci jawaban. */
function findQuiz(data, depth = 0) {
  if (!data || typeof data !== "object" || depth > 5) return null;
  if (Array.isArray(data)) {
    const items = data.filter(x => x && typeof x === "object");
    return items.length ? findQuiz(items[Math.floor(Math.random() * items.length)], depth + 1) : null;
  }
  const o = low(data);
  if (KEYS.answer.some(k => isText(o[k]) || (Array.isArray(o[k]) && o[k].some(isText)))) return o;
  for (const v of Object.values(o)) {
    const found = findQuiz(v, depth + 1);
    if (found) return { ...Object.fromEntries(Object.entries(o).filter(([, x]) => typeof x !== "object")), ...found };
  }
  return null;
}

function parseQuiz(data) {
  const o = findQuiz(data);
  if (!o) return null;
  const pick = (keys, test) => keys.map(k => o[k]).find(test);
  const raw = pick(KEYS.answer, v => isText(v) || (Array.isArray(v) && v.some(isText)));
  const answers = [raw].flat().filter(isText).map(x => String(x).trim());
  const media = keys => pick(keys, isUrl) ?? keys.map(k => o[k]?.url).find(isUrl) ?? null;
  const question = String(pick(KEYS.question, isText) ?? "").trim();
  const image = media(KEYS.image);
  const audio = media(KEYS.audio);
  if (!answers.length || (!question && !image && !audio)) return null;
  const options = [o.options, o.pilihan, o.incorrect_answers && [...o.incorrect_answers, raw]].find(Array.isArray);
  const hint = pick(KEYS.hint, isText);
  return {
    answers,
    question,
    image,
    audio,
    hint: hint ? String(hint) : "",
    options: options ? options.map(x => String(x?.text ?? x)).sort(() => Math.random() - 0.5) : null
  };
}

const norm = s => String(s ?? "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const mask = s => String(s).replace(/(?<=\S)[\p{L}\p{N}]/gu, "_");

function end(chat) {
  clearTimeout(sessions.get(chat)?.timer);
  sessions.delete(chat);
}

function quizGame({ name, aliases = [], title, api, prompt = "Tebak jawabannya!" }) {
  const note = (s, id) => id && s.ids.add(id);
  const clue = (ctx, s) => ctx.reply(`💡 Petunjuk: ${s.hint ? `${s.hint}\n` : ""}${mask(s.answers[0])}`);
  const giveUp = async (ctx, s) => {
    end(ctx.id);
    await ctx.reply(`🏳️ Menyerah. Jawabannya: *${s.answers[0]}*`);
  };
  return {
    name,
    aliases,
    description: `${title}: jawab dengan membalas (reply) soal`,
    example: name,
    category: "Game",
    cooldown: 3,
    async execute({ ctx }) {
      const chat = ctx.id;
      const cur = sessions.get(chat);
      const arg = String(ctx.args?.[0] ?? "").toLowerCase().replace(/^--/, "");
      if (arg === "nyerah" || arg === "clue") {
        if (!cur) return ctx.reply(`Tidak ada soal yang berjalan. Ketik ${ctx.prefix || "."}${name}`);
        return arg === "clue" ? clue(ctx, cur) : giveUp(ctx, cur);
      }
      if (cur) return ctx.reply(`Masih ada soal ${cur.title} yang belum terjawab. Balas soalnya, atau ketik ${ctx.prefix || "."}${cur.game} --nyerah`);
      const s = { game: name, title, ids: new Set() };
      sessions.set(chat, s); // dipesan dulu agar tidak dobel
      try {
        const res = await http.request({ url: `${apiBase()}/api/${api}`, method: "GET", timeout: 30e3 });
        const quiz = parseQuiz(res.data);
        if (!quiz) throw new Error("format soal dari API tidak dikenali");
        Object.assign(s, quiz);
        const P = ctx.prefix || ".";
        const text =
          `*${title}*\n\n${quiz.question || prompt}` +
          (quiz.options ? `\n\n${quiz.options.map((x, i) => `${String.fromCharCode(65 + i)}. ${x}`).join("\n")}` : "") +
          `\n\n⏱️ ${TIME / 1000} detik · balas pesan ini dengan jawabanmu`;
        const sent = await ctx.send.cta(text, app.config?.footer || "", [
          { name: "quick_reply", params: { display_text: "Petunjuk", id: `${P}${name} --clue` } },
          { name: "quick_reply", params: { display_text: "Menyerah", id: `${P}${name} --nyerah` } }
        ], quiz.image ? { image: quiz.image } : {});
        note(s, sent?.key?.id ?? sent?.id);
        if (quiz.audio) note(s, (await ctx.replyAudio(quiz.audio).catch(() => null))?.key?.id);
      } catch (e) {
        end(chat);
        return ctx.fail(`Gagal memuat soal ${title}: ${e.message}`);
      }
      s.timer = setTimeout(() => {
        sessions.delete(chat);
        ctx.reply(`⏰ Waktu habis. Jawabannya: *${s.answers[0]}*`).catch(() => {});
      }, TIME);
      s.timer.unref?.();
    },
    async before({ ctx }) {
      const s = sessions.get(ctx.id);
      if (!s || s.game !== name || !s.answers || ctx.isFromMe || ctx.isBot) return false;
      const text = String(ctx.body ?? ctx.text ?? "").trim();
      if (!text || /^[.#!/]/.test(text)) return false;
      const replied = s.ids.has(ctx.quoted?.id);
      let guess = norm(text);
      // pilihan ganda: huruf A/B/C/D
      if (s.options && /^[a-z]$/.test(guess)) guess = norm(s.options[guess.charCodeAt(0) - 97]);
      const right = s.answers.some(a => norm(a) === guess);
      if (!replied && !right) return false;
      if (replied && /^(nyerah|menyerah)$/.test(guess)) return giveUp(ctx, s).then(() => true);
      if (replied && /^(clue|hint|petunjuk|bantuan)$/.test(guess)) return clue(ctx, s).then(() => true);
      if (!right) {
        const near = s.answers.some(a => similarity(norm(a), guess) >= 0.75);
        await ctx.react(near ? "🤏" : "❌");
        if (near) await ctx.reply("Hampir benar, coba lagi!");
        return true;
      }
      end(ctx.id);
      const user = app.db?.user?.[ctx.sender];
      let bonus = "";
      if (user) {
        gainExp(user, 50);
        gainMoney(user, 500);
        saveDB();
        bonus = "\n+50 exp · +500 uang";
      }
      await ctx.react("✅");
      await ctx.reply(`🎉 Benar! Jawabannya *${s.answers[0]}*${bonus}`);
      return true;
    }
  };
}

export { quizGame, parseQuiz, sessions };
