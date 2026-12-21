// @generated wudysoft-api — /api/anime/sokuja (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/sokuja","name":"sokuja","params":["action","query","url"],"required":[],"actions":["latest","search","detail","episode"],"options":{"action":["latest","search","detail","episode"]},"primary":"query","image":null,"title":"Sokuja"};

export default {
  name: "sokuja",
  aliases: [],
  description: "Sokuja (API anime)",
  example: "sokuja <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
