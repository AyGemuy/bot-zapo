// @generated wudysoft-api — /api/maker/flam-text (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/flam-text","name":"flamtext","params":["query","page"],"required":["query"],"primary":"query","image":null,"title":"Flam Text"};

export default {
  name: "flamtext",
  aliases: ["flam-text"],
  description: "Flam Text (API maker)",
  example: "flamtext <query>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
