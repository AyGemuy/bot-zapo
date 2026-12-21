// @generated wudysoft-api — /api/anime/manhwa-clan (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/manhwa-clan","name":"manhwa-clan","params":["action","genre","query","url"],"required":[],"actions":["search","trending","latest","rating","mostViews","alphabet","new","genre","details"],"options":{"action":["search","trending","latest","rating","mostViews","alphabet","new","genre","details"]},"primary":"query","image":null,"title":"Manhwa Clan"};

export default {
  name: "manhwa-clan",
  aliases: ["manhwaclan"],
  description: "Manhwa Clan (API anime)",
  example: "manhwa-clan <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
