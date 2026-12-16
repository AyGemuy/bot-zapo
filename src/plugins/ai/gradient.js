// @generated wudysoft-api — /api/ai/gradient (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gradient",
  name: "gradient",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Gradient",
  resp: ["success", "error", "statusCode", "fullText", "events", "details"]
};

export default {
  name: "gradient",
  aliases: [],
  description: "Gradient (API ai)",
  example: "gradient <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
