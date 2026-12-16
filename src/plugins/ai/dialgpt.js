// @generated wudysoft-api — /api/ai/dialgpt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/dialgpt",
  name: "dialgpt",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Dialgpt",
  resp: ["state"]
};

export default {
  name: "dialgpt",
  aliases: [],
  description: "Dialgpt (API ai)",
  example: "dialgpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
