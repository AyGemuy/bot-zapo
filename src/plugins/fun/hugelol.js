// @generated wudysoft-api — /api/random/hugelol (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"random/hugelol","name":"hugelol","params":["action","category","url"],"required":[],"actions":["home","detail"],"options":{"action":["home","detail"]},"primary":"url","image":null,"title":"Hugelol"};

export default {
  name: "hugelol",
  aliases: [],
  description: "Hugelol (API random)",
  example: "hugelol <url>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
