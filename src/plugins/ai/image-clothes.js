// @generated wudysoft-api — /api/ai/image/clothes (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/clothes","name":"image-clothes","versions":[1,2,3],"params":["action","image","source","target"],"required":[],"actions":["segment","swap","outfit"],"options":{"action":["segment","swap","outfit"]},"primary":null,"image":"image","title":"Image Clothes","resp":["error"]};

export default {
  name: "image-clothes",
  aliases: ["imageclothes"],
  description: "Image Clothes (API ai) · 3 versi",
  example: "image-clothes --v 3",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
