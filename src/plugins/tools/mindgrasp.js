// @generated wudysoft-api — /api/tools/mindgrasp (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/mindgrasp","name":"mindgrasp","params":["action","q","v"],"required":["action"],"actions":["tools","summarize","transcribe","notes","flashcards","quiz","paraphrase","grammar_check","plagiarism_review","homework_helper","math_solver","question_generator","practice_test","essay_writer","thesis_generator","academic_writer"],"options":{"action":["tools","summarize","transcribe","notes","flashcards","quiz","paraphrase","grammar_check","plagiarism_review","homework_helper","math_solver","question_generator","practice_test","essay_writer","thesis_generator","academic_writer"]},"primary":"q","image":null,"title":"Mindgrasp","resp":["action"]};

export default {
  name: "mindgrasp",
  aliases: [],
  description: "Mindgrasp (API tools)",
  example: "mindgrasp <q>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
