// @generated wudysoft-api — /api/search/bandcamp (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/bandcamp","name":"bandcamp","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Bandcamp"};

export default {
  name: "bandcamp",
  aliases: [],
  description: "Bandcamp (API search)",
  example: "bandcamp <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
