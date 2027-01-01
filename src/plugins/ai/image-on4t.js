// @generated wudysoft-api — /api/ai/image/on4t
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/on4t","name":"image-on4t","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Image On4t","kind":"data","resp":["url"]};

export default {
  name: "image-on4t",
  aliases: ["imageon4t"],
  description: "Image On4t (API ai)",
  example: "image-on4t <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
