// @generated wudysoft-api — /api/quotes/anime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"quotes/anime","name":"quotes-anime","versions":[1,2,3,4],"params":["host","limit"],"required":[],"primary":null,"image":null,"title":"Anime"};

export default {
  name: "quotes-anime",
  aliases: [],
  description: "Anime (API quotes) · 4 versi",
  example: "quotes-anime --v 4",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
