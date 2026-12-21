// @generated wudysoft-api — /api/nsfw/javhd (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/javhd","name":"javhd","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Javhd"};

export default {
  name: "javhd",
  aliases: [],
  description: "Javhd (API nsfw)",
  example: "javhd <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
