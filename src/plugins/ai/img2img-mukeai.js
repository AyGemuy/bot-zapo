// @generated wudysoft-api — /api/ai/img2img/mukeai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img2img/mukeai","name":"img2img-mukeai","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Img2img Mukeai","kind":"data","resp":["status","result"]};

export default {
  name: "img2img-mukeai",
  aliases: ["img2imgmukeai"],
  description: "Img2img Mukeai (API ai)",
  example: "img2img-mukeai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
