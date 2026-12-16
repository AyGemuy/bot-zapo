// @generated wudysoft-api — /api/ai/msquare (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/msquare",
  name: "msquare",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Msquare"
};

export default {
  name: "msquare",
  aliases: [],
  description: "Msquare (API ai)",
  example: "msquare <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
