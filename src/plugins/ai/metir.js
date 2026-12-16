// @generated wudysoft-api — /api/ai/metir (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/metir",
  name: "metir",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Metir",
  resp: ["email", "pass", "is_new", "error"]
};

export default {
  name: "metir",
  aliases: [],
  description: "Metir (API ai)",
  example: "metir <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
