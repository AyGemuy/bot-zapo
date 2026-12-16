// @generated wudysoft-api — /api/ai/islam-ai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/islam-ai",
  name: "islam-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Islam Ai",
  kind: "data",
  resp: ["success", "result", "history", "error"]
};

export default {
  name: "islam-ai",
  aliases: ["islamai"],
  description: "Islam Ai (API ai)",
  example: "islam-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
