// @generated wudysoft-api — /api/islami/quran-murottal (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"islami/quran-murottal","name":"quranmurottal","params":["action","surah","s","ayat","a","qori","q","format"],"required":["action"],"actions":["qori","list","info","ayat","surah","extract"],"primary":"q","image":null,"title":"Quran Murottal","resp":["action"]};

export default {
  name: "quranmurottal",
  aliases: ["quran-murottal"],
  description: "Quran Murottal (API islami)",
  example: "quranmurottal <q>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
