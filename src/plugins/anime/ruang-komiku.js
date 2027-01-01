// @generated wudysoft-api — /api/anime/ruang-komiku (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/ruang-komiku","name":"ruang-komiku","params":["action","query","q","title","slug","id","chapterSlug"],"required":["action"],"actions":["home","trending","latestUpdates","search","detail","chapter"],"options":{"action":["home","trending","latestUpdates","search","detail","chapter"]},"primary":"query","image":null,"title":"Ruang Komiku","resp":["action"]};

export default {
  name: "ruang-komiku",
  aliases: [],
  description: "Ruang Komiku (API anime)",
  example: "ruang-komiku <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
