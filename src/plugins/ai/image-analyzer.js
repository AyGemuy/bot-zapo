// @generated wudysoft-api — /api/ai/image/analyzer
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/analyzer","name":"image-analyzer","params":["url","prompt"],"required":["img"],"primary":"prompt","image":null,"title":"Image Analyzer","kind":"data","resp":["result"]};

export default {
  name: "image-analyzer",
  aliases: ["imageanalyzer"],
  description: "Image Analyzer (API ai)",
  example: "image-analyzer <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
