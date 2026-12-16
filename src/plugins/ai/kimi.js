// @generated wudysoft-api — /api/ai/kimi
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/kimi",
  name: "kimi",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Kimi",
  kind: "data",
  resp: ["result", "all_vents", "chat_list", "suggestions", "chat_history", "recommended_prompts"]
};

export default {
  name: "kimi",
  aliases: [],
  description: "Kimi (API ai)",
  example: "kimi <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
