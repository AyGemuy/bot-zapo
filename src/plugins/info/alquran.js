// @generated wudysoft-api — /api/islami/alquran (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"islami/alquran","name":"alquran","versions":[1,2,3,4,5,6,7],"v":{"1":{"params":["ayah","surah","edition"],"required":[],"resp":["additionalData"]},"2":{"params":[],"required":[],"method":"get"},"3":{"params":["surah","ayat"],"required":["surah","ayat"]},"4":{"params":["type","surahName"],"required":[]},"5":{"params":["action"],"required":[],"actions":["surah_all","surah_number","surah_name","qori_id","qori_name","audio"]},"6":{"params":["action"],"required":[],"actions":["surah","list"]},"7":{"params":["action"],"required":[],"actions":["surah","list","tafsir"]}},"params":["action"],"required":[],"actions":["surah","list","tafsir"],"primary":null,"image":null,"title":"Alquran"};

export default {
  name: "alquran",
  aliases: [],
  description: "Alquran (API islami) · 7 versi",
  example: "alquran --v 7",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
