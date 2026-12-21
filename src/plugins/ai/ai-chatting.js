// @generated wudysoft-api — /api/ai/ai-chatting
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-chatting","name":"ai-chatting","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Ai Chatting","kind":"data","resp":["result"]};

export default {
  name: "ai-chatting",
  aliases: ["aichatting"],
  description: "Ai Chatting (API ai)",
  example: "ai-chatting <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
