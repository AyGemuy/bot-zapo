// @generated wudysoft-api — /api/ai/chataibot
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chataibot",
  name: "chataibot",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chataibot",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "chataibot",
  aliases: [],
  description: "Chataibot (API ai)",
  example: "chataibot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
