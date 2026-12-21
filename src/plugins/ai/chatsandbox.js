// @generated wudysoft-api — /api/ai/chat-sandbox
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chat-sandbox","name":"chatsandbox","params":["action","model","prompt"],"required":[],"primary":"prompt","image":null,"title":"Chat Sandbox","kind":"image","resp":["result","imageUrl"]};

export default {
  name: "chatsandbox",
  aliases: ["chat-sandbox"],
  description: "Chat Sandbox (API ai)",
  example: "chatsandbox <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
