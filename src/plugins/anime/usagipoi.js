// @generated wudysoft-api — /api/anime/usagi-poi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/usagi-poi","name":"usagipoi","params":["action","query","url"],"required":[],"actions":["search","detail","download"],"primary":"query","image":null,"title":"Usagi Poi"};

export default {
  name: "usagipoi",
  aliases: ["usagi-poi"],
  description: "Usagi Poi (API anime)",
  example: "usagipoi <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
