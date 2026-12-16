// @generated wudysoft-api — /api/ai/chatbotx
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatbotx",
  name: "chatbotx",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chatbotx",
  kind: "data",
  resp: ["status", "result", "token", "chunks"]
};

export default {
  name: "chatbotx",
  aliases: [],
  description: "Chatbotx (API ai)",
  example: "chatbotx <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
