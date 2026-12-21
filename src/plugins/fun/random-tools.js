// @generated wudysoft-api — /api/random/tools (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"random/tools","name":"random-tools","params":["action","query"],"required":[],"actions":["cekResi","enhanceImg","tiktokTts","ttsModel","anime","truthOrDare","getCerpen","getCerpenHorror","findSongs","igStalk","similarBand","otakuDesuSearch","filmApikS","filmApikDl"],"options":{"action":["cekResi","enhanceImg","tiktokTts","ttsModel","anime","truthOrDare","getCerpen","getCerpenHorror","findSongs","igStalk","similarBand","otakuDesuSearch","filmApikS","filmApikDl"]},"primary":"query","image":null,"title":"Tools"};

export default {
  name: "random-tools",
  aliases: ["randomtools"],
  description: "Tools (API random)",
  example: "random-tools <query>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
