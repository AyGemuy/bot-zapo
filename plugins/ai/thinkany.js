// @generated wudysoft-api — /api/ai/thinkany (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/thinkany",
  name: "thinkany",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Thinkany",
  kind: "text",
  resp: ["content", "other"]
};

export default {
  name: "thinkany",
  aliases: [],
  description: "Thinkany (API ai)",
  example: "thinkany <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
