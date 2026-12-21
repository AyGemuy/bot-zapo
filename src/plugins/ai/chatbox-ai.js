// @generated wudysoft-api — /api/ai/chatbox-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatbox-ai","name":"chatbox-ai","params":["prompt","uid"],"required":[],"primary":"prompt","image":null,"title":"Chatbox Ai","kind":"data","resp":["result"]};

export default {
  name: "chatbox-ai",
  aliases: ["chatboxai"],
  description: "Chatbox Ai (API ai)",
  example: "chatbox-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
