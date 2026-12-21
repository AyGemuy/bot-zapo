// @generated wudysoft-api — /api/anime/sakura-novel (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/sakura-novel","name":"sakura-novel","params":["action","query","url"],"required":["action"],"actions":["home","search","detail","chapter","genres","novel_list"],"options":{"action":["home","search","detail","chapter","genres","novel_list"]},"primary":"query","image":null,"title":"Sakura Novel","resp":["status","action"]};

export default {
  name: "sakura-novel",
  aliases: ["sakuranovel"],
  description: "Sakura Novel (API anime)",
  example: "sakura-novel <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
