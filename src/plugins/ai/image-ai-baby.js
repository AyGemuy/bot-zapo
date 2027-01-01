// @generated wudysoft-api — /api/ai/image/ai-baby
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/ai-baby","name":"image-ai-baby","params":["father","mother","gender"],"required":["father","mother","gender"],"primary":"father","image":null,"title":"Image Ai Baby","kind":"data","resp":["result"]};

export default {
  name: "image-ai-baby",
  aliases: ["imageaibaby"],
  description: "Image Ai Baby (API ai)",
  example: "image-ai-baby <father>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
