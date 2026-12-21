// @generated wudysoft-api — /api/ai/dopple-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/dopple-ai","name":"dopple-ai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Dopple Ai","kind":"data","resp":["result"]};

export default {
  name: "dopple-ai",
  aliases: ["doppleai"],
  description: "Dopple Ai (API ai)",
  example: "dopple-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
