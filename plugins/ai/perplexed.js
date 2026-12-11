// @generated wudysoft-api — /api/ai/perplexed
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/perplexed",
  name: "perplexed",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Perplexed",
  kind: "text",
  resp: ["answer", "sources", "steps", "stages"]
};

export default {
  name: "perplexed",
  aliases: [],
  description: "Perplexed (API ai)",
  example: "perplexed <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
