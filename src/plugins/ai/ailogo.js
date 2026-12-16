// @generated wudysoft-api — /api/ai/ailogo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ailogo",
  name: "ailogo",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Ailogo"
};

export default {
  name: "ailogo",
  aliases: [],
  description: "Ailogo (API ai)",
  example: "ailogo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
