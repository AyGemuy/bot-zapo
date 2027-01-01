// @generated wudysoft-api — /api/info/cuaca/weawow (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/cuaca/weawow","name":"cuaca-weawow","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Cuaca Weawow","kind":"text","resp":["error","message","location_info"]};

export default {
  name: "cuaca-weawow",
  aliases: ["cuacaweawow"],
  description: "Cuaca Weawow (API info)",
  example: "cuaca-weawow <query>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
