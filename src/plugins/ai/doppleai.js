// @generated wudysoft-api — /api/ai/dopple-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/dopple-ai","name":"doppleai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Dopple Ai","kind":"data","resp":["result"]};

export default {
  name: "doppleai",
  aliases: ["dopple-ai"],
  description: "Dopple Ai (API ai)",
  example: "doppleai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
