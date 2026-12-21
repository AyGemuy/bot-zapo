// @generated wudysoft-api — /api/search/f-droid (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/f-droid","name":"f-droid","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"F Droid"};

export default {
  name: "f-droid",
  aliases: ["fdroid"],
  description: "F Droid (API search)",
  example: "f-droid <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
