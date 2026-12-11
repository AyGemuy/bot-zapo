// @generated wudysoft-api — /api/ai/ai-life
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ai-life",
  name: "ai-life",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Ai Life",
  kind: "data",
  resp: ["result", "error", "mood", "messages", "generationId"]
};

export default {
  name: "ai-life",
  aliases: ["ailife"],
  description: "Ai Life (API ai)",
  example: "ai-life <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
