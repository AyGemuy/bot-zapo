// @generated wudysoft-api — /api/ai/image/loras (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/loras","name":"image-loras","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Image Loras","resp":["success","error","statusCode"]};

export default {
  name: "image-loras",
  aliases: ["imageloras"],
  description: "Image Loras (API ai)",
  example: "image-loras <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
