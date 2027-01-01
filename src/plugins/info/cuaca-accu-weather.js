// @generated wudysoft-api — /api/info/cuaca/accu-weather (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/cuaca/accu-weather","name":"cuaca-accu-weather","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Cuaca Accu Weather","kind":"text","resp":["error","message"]};

export default {
  name: "cuaca-accu-weather",
  aliases: ["cuacaaccuweather"],
  description: "Cuaca Accu Weather (API info)",
  example: "cuaca-accu-weather <query>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
