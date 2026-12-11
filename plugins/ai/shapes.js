// @generated wudysoft-api — /api/ai/shapes (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/shapes",
  name: "shapes",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Shapes",
  resp: ["success", "error", "msg_id", "chat_id", "time", "details"]
};

export default {
  name: "shapes",
  aliases: [],
  description: "Shapes (API ai)",
  example: "shapes <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
