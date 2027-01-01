// @generated wudysoft-api — /api/ai/image/ai-filter
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/ai-filter","name":"image-ai-filter","params":["action","input","type"],"required":["action"],"actions":["txt2img","img2img","style"],"options":{"action":["txt2img","img2img","style"]},"primary":"input","image":null,"title":"Image Ai Filter","kind":"data","resp":["success","result"]};

export default {
  name: "image-ai-filter",
  aliases: ["imageaifilter"],
  description: "Image Ai Filter (API ai)",
  example: "image-ai-filter <input>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
