// @generated wudysoft-api — /api/ai/aichat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aichat",
  name: "ai-aichat",
  params: ["prompt", "model"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aichat",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "ai-aichat",
  aliases: ["aiaichat"],
  description: "Aichat (API ai)",
  example: "ai-aichat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
