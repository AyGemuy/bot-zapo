// @generated wudysoft-api — /api/ai/phind
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/phind",
  name: "phind",
  params: ["prompt", "systemPrompt", "model"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Phind",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "phind",
  aliases: [],
  description: "Phind (API ai)",
  example: "phind <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
