// @generated wudysoft-api — /api/anime/konachan (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/konachan","name":"konachan","params":["action","tags"],"required":["action"],"actions":["list","random","search"],"options":{"action":["list","random","search"]},"primary":null,"image":null,"title":"Konachan","resp":["status","action"]};

export default {
  name: "konachan",
  aliases: [],
  description: "Konachan (API anime)",
  example: "konachan",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
