// @generated wudysoft-api — /api/ai/pocketai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pocketai",
  name: "pocketai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Pocketai",
  kind: "text",
  resp: ["success", "error", "message", "available", "result", "status", "data"]
};

export default {
  name: "pocketai",
  aliases: [],
  description: "Pocketai (API ai)",
  example: "pocketai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
