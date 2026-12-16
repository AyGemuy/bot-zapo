// @generated wudysoft-api — /api/ai/wordle
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/wordle",
  name: "wordle",
  params: ["prompt", "assistant"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Wordle",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "wordle",
  aliases: [],
  description: "Wordle (API ai)",
  example: "wordle <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
