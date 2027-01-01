// @generated wudysoft-api — /api/sound/windah (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/windah","name":"windah","params":[],"required":[],"primary":null,"image":null,"title":"Windah"};

export default {
  name: "windah",
  aliases: [],
  description: "Windah (API sound)",
  example: "windah",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
