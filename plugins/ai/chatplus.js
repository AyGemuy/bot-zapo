// @generated wudysoft-api — /api/ai/chatplus
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatplus",
  name: "chatplus",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chatplus",
  kind: "data",
  resp: ["result", "sessionId", "usage", "reason", "messageId"]
};

export default {
  name: "chatplus",
  aliases: [],
  description: "Chatplus (API ai)",
  example: "chatplus <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
