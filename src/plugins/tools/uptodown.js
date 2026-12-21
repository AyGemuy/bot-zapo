// @generated wudysoft-api — /api/apps/uptodown (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/uptodown","name":"uptodown","params":["action","query","slug"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Uptodown"};

export default {
  name: "uptodown",
  aliases: [],
  description: "Uptodown (API apps)",
  example: "uptodown <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
