// @generated wudysoft-api — /api/ai/aiagents (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aiagents",
  name: "aiagents",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aiagents"
};

export default {
  name: "aiagents",
  aliases: [],
  description: "Aiagents (API ai)",
  example: "aiagents <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
