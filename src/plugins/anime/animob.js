// @generated wudysoft-api — /api/anime/animob (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/animob","name":"animob","params":["action","query","id","episodeId"],"required":["action"],"primary":"query","image":null,"title":"Animob"};

export default {
  name: "animob",
  aliases: [],
  description: "Animob (API anime)",
  example: "animob <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
