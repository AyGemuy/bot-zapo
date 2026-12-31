// Mesin kuis tebak-tebakan bersama: ambil soal → kirim (teks/gambar/audio) → jawab dengan reply → hadiah.
//   .<game>            soal baru            .<game> --clue     petunjuk
//   .<game> --nyerah   menyerah             (atau reply "clue" / "nyerah" pada soal)
// Data API dibaca longgar (bentuk respons tiap endpoint berbeda). Bila jawaban tak bisa dikenali, soal TIDAK
// dikirim supaya kunci jawaban tidak pernah bocor.
import http from "@/core/http.js";
import { errorOf } from "@/api/wudysoft.js";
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

// sebagian sumber (mis. tebak-lirik) mengisi kolom jawaban dengan kata perintah, bukan jawabannya
const BAD_ANSWER = /^(lengkapi|lengkapilah|jawab|jawaban)$/i;

function parseQuiz(data) {
  const o = findQuiz(data);
  if (!o) return null;
  const pick = (keys, test) => keys.map(k => o[k]).find(test);
  const raw = pick(KEYS.answer, v => isText(v) || (Array.isArray(v) && v.some(isText)));
  const answers = [raw].flat().filter(isText).map(x => unescapeHtml(String(x).trim()));
  const media = keys => pick(keys, isUrl) ?? keys.map(k => o[k]?.url).find(isUrl) ?? null;
  const question = unescapeHtml(String(pick(KEYS.question, isText) ?? "").trim());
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
    options: options ? options.map(x => unescapeHtml(String(x?.text ?? x))).sort(() => Math.random() - 0.5) : null
  };
}

const norm = s => String(s ?? "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
// jawaban sangat pendek (mis. lambang unsur "Y") disamarkan seluruhnya agar petunjuk tidak membocorkannya
const mask = s => String(s).replace(String(s).length <= 2 ? /[\p{L}\p{N}]/gu : /(?<=\S)[\p{L}\p{N}]/gu, "_");
const ENTITIES = { quot: '"', amp: "&", lt: "<", gt: ">", apos: "'", eacute: "é" };
const unescapeHtml = s =>
  s.replace(/&(#\d+|\w+);/g, (m, e) => (e[0] === "#" ? String.fromCodePoint(Number(e.slice(1))) : (ENTITIES[e] ?? m)));

function end(chat) {
  clearTimeout(sessions.get(chat)?.timer);
  clearTimeout(sessions.get(chat)?.half);
  sessions.delete(chat);
}

/** Papan skor per chat; tersimpan di database chat bila ada, selain itu di memori. */
const memScore = new Map();
function scores(chat) {
  const c = app.db?.chat?.[chat];
  if (c) return (c.quizScore ??= {});
  if (!memScore.has(chat)) memScore.set(chat, {});
  return memScore.get(chat);
}
const tag = jid => `@${String(jid).split("@")[0]}`;
function addScore(chat, sender, points) {
  const board = scores(chat);
  const me = (board[sender] ??= { poin: 0, menang: 0, beruntun: 0, rekor: 0 });
  for (const [jid, v] of Object.entries(board)) if (jid !== sender) v.beruntun = 0;
  me.beruntun++;
  me.rekor = Math.max(me.rekor, me.beruntun);
  const combo = Math.min(me.beruntun - 1, 5) * 2;
  me.menang++;
  me.poin += points + combo;
  return { ...me, combo };
}
async function showBoard(ctx) {
  const rows = Object.entries(scores(ctx.id)).sort((a, b) => b[1].poin - a[1].poin).slice(0, 10);
  if (!rows.length) return ctx.reply("Belum ada skor di chat ini. Jawab soal pertama untuk masuk papan skor.");
  const medal = ["🥇", "🥈", "🥉"];
  return ctx.reply(
    `🏆 *Papan Skor Kuis*\n\n${rows.map(([jid, v], i) => `${medal[i] ?? `${i + 1}.`} ${tag(jid)} · ${v.poin} poin · ${v.menang} benar · rekor beruntun ${v.rekor}`).join("\n")}`,
    { mentions: rows.map(r => r[0]) }
  );
}
const left = s => Math.max(0, Math.ceil((s.startedAt + TIME - Date.now()) / 1000));
const nextButtons = (P, name) => [
  { name: "quick_reply", params: { display_text: "Soal berikutnya", id: `${P}${name}` } },
  { name: "quick_reply", params: { display_text: "Papan skor", id: `${P}${name} --skor` } }
];

function quizGame({ name, aliases = [], title, api, map, prompt = "Tebak jawabannya!" }) {
  const note = (s, id) => id && s.ids.add(id);
  const clue = (ctx, s) => {
    s.hinted = true; // poin dipotong bila petunjuk diminta
    return ctx.reply(`💡 Petunjuk: ${s.hint ? `${s.hint}\n` : ""}${mask(s.answers[0])}`);
  };
  const giveUp = async (ctx, s) => {
    end(ctx.id);
    const P = ctx.prefix || ".";
    await ctx.send.cta(`🏳️ Menyerah. Jawabannya: *${s.answers[0]}*`, app.config?.footer || "", nextButtons(P, name));
  };
  return {
    name,
    aliases,
    description: `${title}: jawab dengan membalas (reply) soal · --skor papan skor`,
    example: name,
    category: "Game",
    cooldown: 3,
    async execute({ ctx }) {
      const chat = ctx.id;
      const cur = sessions.get(chat);
      const arg = String(ctx.args?.[0] ?? "").toLowerCase().replace(/^--/, "");
      if (arg === "skor" || arg === "top") return showBoard(ctx);
      if (arg === "nyerah" || arg === "clue") {
        if (!cur) return ctx.reply(`Tidak ada soal yang berjalan. Ketik ${ctx.prefix || "."}${name}`);
        return arg === "clue" ? clue(ctx, cur) : giveUp(ctx, cur);
      }
      if (cur) return ctx.reply(`Masih ada soal ${cur.title} yang belum terjawab. Balas soalnya, atau ketik ${ctx.prefix || "."}${cur.game} --nyerah`);
      const s = { game: name, title, ids: new Set() };
      sessions.set(chat, s); // dipesan dulu agar tidak dobel
      try {
        let quiz;
        for (let i = 0; i < 4; i++) {
          const res = await http.request({ url: `${apiBase()}/api/${api}`, method: "GET", timeout: 30e3 });
          const failed = errorOf(res.data); // sebagian endpoint membalas HTTP 200 berisi pesan error
          if (failed) throw new Error(`API: ${failed}`);
          quiz = parseQuiz(map ? map(res.data) : res.data);
          if (!quiz) throw new Error("format soal dari API tidak dikenali");
          quiz.answers = quiz.answers.filter(x => !BAD_ANSWER.test(x));
          if (quiz.answers.length) break;
        }
        if (!quiz.answers.length) throw new Error("API mengirim soal tanpa jawaban yang benar, coba lagi");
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
      s.startedAt = Date.now();
      s.tries = 0;
      s.timer = setTimeout(() => {
        end(chat);
        ctx.send
          .cta(`⏰ Waktu habis. Jawabannya: *${s.answers[0]}*`, app.config?.footer || "", nextButtons(ctx.prefix || ".", name))
          .catch(() => {});
      }, TIME);
      s.timer.unref?.();
      // petunjuk otomatis di pertengahan waktu (tidak memotong poin)
      s.half = setTimeout(() => {
        if (sessions.get(chat) === s && !s.hinted)
          ctx.reply(`⏳ Sisa ${left(s)} detik. Bocoran: ${mask(s.answers[0])}`).catch(() => {});
      }, TIME / 2);
      s.half.unref?.();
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
        s.tries++;
        await ctx.react(near ? "🤏" : "❌");
        if (near) await ctx.reply(`Hampir benar! Sisa ${left(s)} detik.`);
        else if (s.tries % 3 === 0) await ctx.reply(`Sudah ${s.tries} tebakan salah. Sisa ${left(s)} detik.`);
        return true;
      }
      end(ctx.id);
      const rest = left(s);
      const seconds = Math.round((Date.now() - s.startedAt) / 1000);
      const points = Math.max(1, Math.round((10 + rest / 9) / (s.hinted ? 2 : 1)));
      const me = addScore(ctx.id, ctx.sender, points);
      const user = app.db?.user?.[ctx.sender];
      let bonus = "";
      if (user) {
        const exp = 30 + Math.round(rest / 3) + me.combo * 5;
        const money = 300 + rest * 5 + me.combo * 50;
        gainExp(user, exp);
        gainMoney(user, money);
        bonus = `\n+${exp} exp · +${money} uang`;
      }
      saveDB();
      await ctx.react("✅");
      await ctx.send.cta(
        `🎉 ${tag(ctx.sender)} benar dalam ${seconds} detik!\nJawabannya *${s.answers[0]}*\n\n+${points + me.combo} poin (total ${me.poin})` +
          (me.beruntun > 1 ? `\n🔥 Beruntun ${me.beruntun}×` : "") +
          bonus,
        app.config?.footer || "",
        nextButtons(ctx.prefix || ".", name),
        { mentions: [ctx.sender] }
      );
      return true;
    }
  };
}

export { quizGame, parseQuiz, sessions };
