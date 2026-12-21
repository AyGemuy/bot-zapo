// @generated wudysoft-api — /api/ai/photo-gpt
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/photo-gpt","name":"photogpt","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Photo Gpt","kind":"data","resp":["session_id","status","urls","results"]};

export default {
  name: "photogpt",
  aliases: ["photo-gpt"],
  description: "Photo Gpt (API ai)",
  example: "photogpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
