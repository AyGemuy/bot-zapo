// @generated wudysoft-api — /api/islami/quran-murottal (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"islami/quran-murottal","name":"quran-murottal","params":["action"],"required":["action"],"actions":["qori","list","info","ayat","surah","extract"],"options":{"action":["qori","list","info","ayat","surah","extract"]},"primary":null,"image":null,"title":"Quran Murottal","resp":["action"]};

export default {
  name: "quran-murottal",
  aliases: ["quranmurottal"],
  description: "Quran Murottal (API islami)",
  example: "quran-murottal",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
