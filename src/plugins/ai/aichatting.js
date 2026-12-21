// @generated wudysoft-api — /api/ai/ai-chatting
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-chatting","name":"aichatting","params":["query"],"required":[],"primary":"query","image":null,"title":"Ai Chatting","kind":"data","resp":["result"]};

export default {
  name: "aichatting",
  aliases: ["ai-chatting"],
  description: "Ai Chatting (API ai)",
  example: "aichatting <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
