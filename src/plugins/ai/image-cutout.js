// @generated wudysoft-api — /api/ai/image/cutout
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/cutout","name":"image-cutout","params":["prompt","style","quantity","width","height"],"required":[],"primary":"prompt","image":null,"title":"Image Cutout","kind":"data","resp":["success","data"]};

export default {
  name: "image-cutout",
  aliases: ["imagecutout"],
  description: "Image Cutout (API ai)",
  example: "image-cutout <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
