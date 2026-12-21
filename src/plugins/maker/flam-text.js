// @generated wudysoft-api — /api/maker/flam-text (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/flam-text","name":"flam-text","params":["query","page"],"required":["query"],"primary":"query","image":null,"title":"Flam Text"};

export default {
  name: "flam-text",
  aliases: ["flamtext"],
  description: "Flam Text (API maker)",
  example: "flam-text <query>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
