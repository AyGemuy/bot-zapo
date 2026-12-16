// @generated wudysoft-api — /api/ai/chatmax
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatmax",
  name: "chatmax",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chatmax",
  kind: "data",
  resp: ["status", "result", "chunks", "state", "availableModels", "error"]
};

export default {
  name: "chatmax",
  aliases: [],
  description: "Chatmax (API ai)",
  example: "chatmax <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
