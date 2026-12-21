// @generated wudysoft-api — /api/search/felo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/felo","name":"felo","params":["action","query"],"required":["action"],"actions":["chat","models"],"options":{"action":["chat","models"]},"primary":"query","image":null,"title":"Felo"};

export default {
  name: "felo",
  aliases: [],
  description: "Felo (API search)",
  example: "felo <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
