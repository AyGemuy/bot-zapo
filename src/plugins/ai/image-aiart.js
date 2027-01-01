// @generated wudysoft-api — /api/ai/image/aiart
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/aiart","name":"image-aiart","params":["action","prompt","imageUrl"],"required":["action"],"actions":["enhance","txt2img","img2img"],"options":{"action":["enhance","txt2img","img2img"]},"primary":"prompt","image":"imageUrl","title":"Image Aiart","kind":"data","resp":["result"]};

export default {
  name: "image-aiart",
  aliases: ["imageaiart"],
  description: "Image Aiart (API ai)",
  example: "image-aiart <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
