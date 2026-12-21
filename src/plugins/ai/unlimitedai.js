// @generated wudysoft-api — /api/ai/unlimited-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/unlimited-ai","name":"unlimitedai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Unlimited Ai","kind":"data","resp":["result","chat_id","history_count","mode","prompt","aspect_ratio"]};

export default {
  name: "unlimitedai",
  aliases: ["unlimited-ai"],
  description: "Unlimited Ai (API ai)",
  example: "unlimitedai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
