// @generated wudysoft-api — /api/ai/ai-chat-pro
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-chat-pro","name":"aichatpro","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ai Chat Pro","kind":"data","resp":["status","result","chunks","token"]};

export default {
  name: "aichatpro",
  aliases: ["ai-chat-pro"],
  description: "Ai Chat Pro (API ai)",
  example: "aichatpro <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
