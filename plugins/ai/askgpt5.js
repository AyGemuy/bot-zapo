// @generated wudysoft-api — /api/ai/askgpt5 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/askgpt5",
  name: "askgpt5",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Askgpt5"
};

export default {
  name: "askgpt5",
  aliases: [],
  description: "Askgpt5 (API ai)",
  example: "askgpt5 <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
