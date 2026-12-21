// @generated wudysoft-api — /api/ai/chat-tide
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chat-tide","name":"chat-tide","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Chat Tide","kind":"data","resp":["status","result","chunks"]};

export default {
  name: "chat-tide",
  aliases: [],
  description: "Chat Tide (API ai)",
  example: "chat-tide <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
