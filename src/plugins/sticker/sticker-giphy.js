// @generated wudysoft-api — /api/sticker/giphy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sticker/giphy","name":"sticker-giphy","params":["action","q","id"],"required":["action"],"actions":["trending_searches","trending_stickers","search_channels","search_stickers","detail_gif"],"options":{"action":["trending_searches","trending_stickers","search_channels","search_stickers","detail_gif"]},"primary":"q","image":null,"title":"Giphy"};

export default {
  name: "sticker-giphy",
  aliases: ["stickergiphy"],
  description: "Giphy (API sticker)",
  example: "sticker-giphy <q>",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
