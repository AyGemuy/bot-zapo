// @generated wudysoft-api — /api/ai/smartchatbot
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/smartchatbot",
  name: "smartchatbot",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Smartchatbot",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "smartchatbot",
  aliases: [],
  description: "Smartchatbot (API ai)",
  example: "smartchatbot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
