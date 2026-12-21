// @generated wudysoft-api — /api/ai/chat-plus
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chat-plus","name":"chat-plus","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Chat Plus","kind":"data","resp":["result","sessionId","usage","reason","messageId"]};

export default {
  name: "chat-plus",
  aliases: ["chatplus"],
  description: "Chat Plus (API ai)",
  example: "chat-plus <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
