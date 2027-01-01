// @generated wudysoft-api — /api/sticker/sticker-box (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sticker/sticker-box","name":"sticker-box","params":["action","title","tagId"],"required":["action"],"actions":["categories","recommendations","search","cards_tags","cards"],"options":{"action":["categories","recommendations","search","cards_tags","cards"]},"primary":"title","image":null,"title":"Sticker Box"};

export default {
  name: "sticker-box",
  aliases: [],
  description: "Sticker Box (API sticker)",
  example: "sticker-box <title>",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
