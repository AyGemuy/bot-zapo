// @generated wudysoft-api — /api/ai/image/clothes (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/clothes","name":"image-clothes","versions":[1,2,3],"v":{"1":{"params":["action","image","source","target"],"required":["action"],"actions":["segment","swap","outfit"]},"2":{"params":["source","target"],"required":["source","target"],"kind":"image"},"3":{"params":["source","target"],"required":["source","target"],"resp":["error"]}},"params":["source","target"],"required":["source","target"],"primary":"source","image":null,"title":"Image Clothes","resp":["error"]};

export default {
  name: "image-clothes",
  aliases: ["imageclothes"],
  description: "Image Clothes (API ai) · 3 versi",
  example: "image-clothes <source> --v 3",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
