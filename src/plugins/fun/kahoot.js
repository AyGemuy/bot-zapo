// @generated wudysoft-api — /api/fun/kahoot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"fun/kahoot","name":"kahoot","params":["action"],"required":["action"],"primary":null,"image":null,"title":"Kahoot"};

export default {
  name: "kahoot",
  aliases: [],
  description: "Kahoot (API fun)",
  example: "kahoot",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
