// @generated wudysoft-api — /api/sticker/stickerly (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sticker/stickerly","name":"sticker-stickerly","versions":[1,2,3],"params":["url"],"required":[],"primary":"url","image":null,"title":"Stickerly","resp":["packId","name","authorName","isAnimated","isPaid","viewCount","exportCount","shareUrl","resourceUrlPrefix","updated","resourceZip","zipUrl"]};

export default {
  name: "sticker-stickerly",
  aliases: ["stickerstickerly"],
  description: "Stickerly (API sticker) · 3 versi",
  example: "sticker-stickerly <url> --v 3",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
