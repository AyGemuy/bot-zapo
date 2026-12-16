// @generated wudysoft-api — /api/ai/ai-story
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ai-story",
  name: "ai-story",
  params: ["text"],
  required: ["text"],
  primary: "text",
  image: null,
  title: "Ai Story",
  kind: "data",
  resp: ["success", "result", "error"]
};

export default {
  name: "ai-story",
  aliases: ["aistory"],
  description: "Ai Story (API ai)",
  example: "ai-story <text>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
