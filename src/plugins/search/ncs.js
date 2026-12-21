// @generated wudysoft-api — /api/search/ncs (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/ncs","name":"ncs","params":["action","page","display","limit","q","query","genre","mood","slug","url","tid","trackId","delayMs","stopOnError"],"required":["action"],"actions":["home","search","detail","getDownloadInfo","download","completeScraping","getGenres","getMoods"],"options":{"action":["home","search","detail","getDownloadInfo","download","completeScraping","getGenres","getMoods"]},"primary":"query","image":null,"title":"Ncs"};

export default {
  name: "ncs",
  aliases: [],
  description: "Ncs (API search)",
  example: "ncs <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
