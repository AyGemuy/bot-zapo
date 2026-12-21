// @generated wudysoft-api — /api/anime/terbit21 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/terbit21","name":"terbit21","params":["action","query","url"],"required":[],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Terbit21"};

export default {
  name: "terbit21",
  aliases: [],
  description: "Terbit21 (API anime)",
  example: "terbit21 <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
