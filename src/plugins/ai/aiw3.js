// @generated wudysoft-api — /api/ai/aiw3 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aiw3",
  name: "aiw3",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aiw3",
  resp: ["success", "error"]
};

export default {
  name: "aiw3",
  aliases: [],
  description: "Aiw3 (API ai)",
  example: "aiw3 <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
