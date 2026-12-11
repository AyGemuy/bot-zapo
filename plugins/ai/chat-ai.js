// @generated wudysoft-api — /api/ai/chat-ai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chat-ai",
  name: "chat-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chat Ai",
  kind: "data",
  resp: ["result", "metadata"]
};

export default {
  name: "chat-ai",
  aliases: ["chatai"],
  description: "Chat Ai (API ai)",
  example: "chat-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
