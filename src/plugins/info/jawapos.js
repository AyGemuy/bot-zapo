// @generated wudysoft-api — /api/news/jawapos (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"news/jawapos","name":"jawapos","params":["action","query","id","slug"],"required":["action"],"actions":["menu","search","latest","detail","category","author"],"options":{"action":["menu","search","latest","detail","category","author"]},"primary":"query","image":null,"title":"Jawapos","resp":["status","action"]};

export default {
  name: "jawapos",
  aliases: [],
  description: "Jawapos (API news)",
  example: "jawapos <query>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
