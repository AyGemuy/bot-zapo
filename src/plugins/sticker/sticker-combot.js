// @generated wudysoft-api — /api/sticker/combot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sticker/combot","name":"sticker-combot","params":["action","query","q","title"],"required":["action"],"actions":["popular","trending","top","search"],"options":{"action":["popular","trending","top","search"]},"primary":"query","image":null,"title":"Combot","resp":["action"]};

export default {
  name: "sticker-combot",
  aliases: ["stickercombot"],
  description: "Combot (API sticker)",
  example: "sticker-combot <query>",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
