// @generated wudysoft-api — /api/maker/ephoto (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/ephoto","name":"ephoto","params":["action","query","url"],"required":["action"],"actions":["search","check","create"],"options":{"action":["search","check","create"]},"primary":"query","image":null,"title":"Ephoto"};

export default {
  name: "ephoto",
  aliases: [],
  description: "Ephoto (API maker)",
  example: "ephoto <query>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
