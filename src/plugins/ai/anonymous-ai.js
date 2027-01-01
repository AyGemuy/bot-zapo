// @generated wudysoft-api — /api/ai/anonymous-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/anonymous-ai","name":"anonymous-ai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Anonymous Ai","kind":"data","resp":["success","history","error","output"]};

export default {
  name: "anonymous-ai",
  aliases: [],
  description: "Anonymous Ai (API ai)",
  example: "anonymous-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
