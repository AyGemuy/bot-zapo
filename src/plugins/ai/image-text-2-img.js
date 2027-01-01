// @generated wudysoft-api — /api/ai/image/text-2-img (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/text-2-img","name":"image-text-2-img","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Image Text 2 Img"};

export default {
  name: "image-text-2-img",
  aliases: ["imagetext2img"],
  description: "Image Text 2 Img (API ai)",
  example: "image-text-2-img <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
