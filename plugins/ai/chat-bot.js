// @generated wudysoft-api — /api/ai/chat-bot
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chat-bot",
  name: "chat-bot",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chat Bot",
  kind: "data",
  resp: [
    "result",
    "file_size",
    "process_id",
    "messages",
    "id",
    "created",
    "model",
    "finish_reason",
    "usage"
  ]
};

export default {
  name: "chat-bot",
  aliases: ["chatbot"],
  description: "Chat Bot (API ai)",
  example: "chat-bot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
