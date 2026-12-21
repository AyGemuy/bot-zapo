// @generated wudysoft-api — /api/anime/pahe (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/pahe","name":"pahe","params":["action","query","url"],"required":[],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Pahe"};

export default {
  name: "pahe",
  aliases: [],
  description: "Pahe (API anime)",
  example: "pahe <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
