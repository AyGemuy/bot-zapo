// @generated wudysoft-api — /api/maker/text (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/text","name":"text","versions":[1,2],"params":["action","query","type","url","text"],"required":[],"actions":["search","generate"],"options":{"action":["search","generate"]},"primary":"query","image":null,"title":"Text"};

export default {
  name: "text",
  aliases: [],
  description: "Text (API maker) · 2 versi",
  example: "text <query> --v 2",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
