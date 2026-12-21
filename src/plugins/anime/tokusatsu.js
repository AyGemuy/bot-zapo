// @generated wudysoft-api — /api/anime/tokusatsu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/tokusatsu","name":"tokusatsu","params":["action","url","query"],"required":["action"],"actions":["list","detail","search"],"options":{"action":["list","detail","search"]},"primary":"query","image":null,"title":"Tokusatsu","resp":["status","action"]};

export default {
  name: "tokusatsu",
  aliases: [],
  description: "Tokusatsu (API anime)",
  example: "tokusatsu <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
