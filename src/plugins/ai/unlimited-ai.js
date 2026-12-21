// @generated wudysoft-api — /api/ai/unlimited-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/unlimited-ai","name":"unlimited-ai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Unlimited Ai","kind":"data","resp":["result","chat_id","history_count","mode","prompt","aspect_ratio"]};

export default {
  name: "unlimited-ai",
  aliases: ["unlimitedai"],
  description: "Unlimited Ai (API ai)",
  example: "unlimited-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
