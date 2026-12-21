// @generated wudysoft-api — /api/ai/chatbox-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatbox-ai","name":"chatboxai","params":["prompt","uid"],"required":[],"primary":"prompt","image":null,"title":"Chatbox Ai","kind":"data","resp":["result"]};

export default {
  name: "chatboxai",
  aliases: ["chatbox-ai"],
  description: "Chatbox Ai (API ai)",
  example: "chatboxai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
