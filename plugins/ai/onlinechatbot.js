// @generated wudysoft-api — /api/ai/onlinechatbot
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/onlinechatbot",
  name: "onlinechatbot",
  params: ["action", "characterName", "prompt", "userQuestion"],
  required: ["action"],
  actions: ["getCharacters", "chat", "create"],
  primary: "prompt",
  image: null,
  title: "Onlinechatbot",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "onlinechatbot",
  aliases: [],
  description: "Onlinechatbot (API ai)",
  example: "onlinechatbot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
