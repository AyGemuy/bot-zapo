// @generated wudysoft-api — /api/ai/video-ai-enhancer
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/video-ai-enhancer","name":"videoaienhancer","params":["media"],"required":["media"],"primary":"media","image":null,"title":"Video Ai Enhancer","kind":"data","resp":["status","result","time","length","mode"]};

export default {
  name: "videoaienhancer",
  aliases: ["video-ai-enhancer"],
  description: "Video Ai Enhancer (API ai)",
  example: "videoaienhancer <media>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
