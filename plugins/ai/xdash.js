// @generated wudysoft-api — /api/ai/xdash (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/xdash",
  name: "xdash",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Xdash",
  resp: ["success", "error", "details"]
};

export default {
  name: "xdash",
  aliases: [],
  description: "Xdash (API ai)",
  example: "xdash <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
