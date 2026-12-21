// @generated wudysoft-api — /api/ai/images-art
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/images-art","name":"imagesart","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Images Art","kind":"data","resp":["status","result","token"]};

export default {
  name: "imagesart",
  aliases: ["images-art"],
  description: "Images Art (API ai)",
  example: "imagesart <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
