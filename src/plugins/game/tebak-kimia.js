import { quizGame } from "@/game/quiz.js";

export default quizGame({
  name: "tebak-kimia",
  aliases: ["tebakkimia"],
  title: "Tebak Kimia",
  api: "game/tebak-kimia",
  map: d => ({ soal: d?.unsur ? `Apa lambang unsur *${d.unsur}*?` : "", jawaban: d?.lambang })
});
