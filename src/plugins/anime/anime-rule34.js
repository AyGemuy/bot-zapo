// @generated wudysoft-api — /api/anime/rule34 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/rule34","name":"anime-rule34","params":["action","query","url"],"required":["action"],"actions":["search","detail","home"],"options":{"action":["search","detail","home"]},"primary":"query","image":null,"title":"Rule34"};

export default {
  name: "anime-rule34",
  aliases: ["animerule34"],
  description: "Rule34 (API anime)",
  example: "anime-rule34 <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
