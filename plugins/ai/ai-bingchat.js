// @generated wudysoft-api — /api/ai/bingchat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/bingchat",
  name: "ai-bingchat",
  params: ["prompt", "style", "invoice"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Bingchat",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "ai-bingchat",
  aliases: ["aibingchat"],
  description: "Bingchat (API ai)",
  example: "ai-bingchat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
