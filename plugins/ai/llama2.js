// @generated wudysoft-api — /api/ai/llama2
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/llama2",
  name: "llama2",
  params: ["prompt", "type", "maxTokens", "temperature", "topP", "topK", "repetitionPenalty"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Llama2",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "llama2",
  aliases: [],
  description: "Llama2 (API ai)",
  example: "llama2 <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
