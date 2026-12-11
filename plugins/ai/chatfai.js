// @generated wudysoft-api — /api/ai/chatfai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatfai",
  name: "chatfai",
  params: ["action", "prompt", "cid", "timeout", "query"],
  required: ["action"],
  primary: "prompt",
  image: null,
  title: "Chatfai",
  kind: "text",
  resp: ["success", "results", "message"]
};

export default {
  name: "chatfai",
  aliases: [],
  description: "Chatfai (API ai)",
  example: "chatfai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
