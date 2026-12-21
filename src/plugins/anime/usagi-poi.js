// @generated wudysoft-api — /api/anime/usagi-poi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/usagi-poi","name":"usagi-poi","params":["action","query","url"],"required":[],"actions":["search","detail","download"],"options":{"action":["search","detail","download"]},"primary":"query","image":null,"title":"Usagi Poi"};

export default {
  name: "usagi-poi",
  aliases: ["usagipoi"],
  description: "Usagi Poi (API anime)",
  example: "usagi-poi <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
