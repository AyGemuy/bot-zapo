// @generated wudysoft-api — /api/download/lucida (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/lucida","name":"lucida","params":["action","query","ids"],"required":["action"],"actions":["search","download"],"options":{"action":["search","download"]},"primary":"query","image":null,"title":"Lucida"};

export default {
  name: "lucida",
  aliases: [],
  description: "Lucida (API download)",
  example: "lucida <query>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
