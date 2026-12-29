import { quizGame } from "@/game/quiz.js";

export default quizGame({
  name: "tebak-surah",
  aliases: ["tebaksurah"],
  title: "Tebak Surah",
  api: "game/tebak-surah",
  map: d => ({
    soal: "Dengarkan ayatnya. Ini surah apa? (nama latin)",
    audio: d?.audio,
    jawaban: [d?.surah?.englishName, d?.surah?.englishName?.replace(/aa/gi, "a"), d?.surah?.name].filter(Boolean)
  })
});
