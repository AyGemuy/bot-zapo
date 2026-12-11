// @generated wudysoft-api — /api/ai/chat-everywhere
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chat-everywhere",
  name: "chat-everywhere",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chat Everywhere",
  kind: "data",
  resp: ["status", "result", "state"]
};

export default {
  name: "chat-everywhere",
  aliases: ["chateverywhere"],
  description: "Chat Everywhere (API ai)",
  example: "chat-everywhere <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
