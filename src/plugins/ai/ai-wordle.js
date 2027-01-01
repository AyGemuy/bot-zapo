// @generated wudysoft-api — /api/ai/wordle
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/wordle","name":"ai-wordle","params":["prompt","assistant"],"required":["prompt"],"primary":"prompt","image":null,"title":"Wordle","kind":"data","resp":["result"]};

export default {
  name: "ai-wordle",
  aliases: ["aiwordle"],
  description: "Wordle (API ai)",
  example: "ai-wordle <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
