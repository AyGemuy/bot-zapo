import { quizGame } from "@/game/quiz.js";

export default quizGame({
  name: "game-emoji",
  aliases: ["gameemoji"],
  title: "Tebak Emoji",
  api: "game/emoji",
  map: d => ({ soal: d?.character ? `${d.character}\n\nApa nama emoji ini? (bahasa Inggris)` : "", jawaban: d?.unicodeName })
});
