// @generated wudysoft-api — /api/ai/video-ai-enhancer
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/video-ai-enhancer","name":"video-ai-enhancer","params":["media"],"required":["media"],"primary":"media","image":null,"title":"Video Ai Enhancer","kind":"data","resp":["status","result","time","length","mode"]};

export default {
  name: "video-ai-enhancer",
  aliases: ["videoaienhancer"],
  description: "Video Ai Enhancer (API ai)",
  example: "video-ai-enhancer <media>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
