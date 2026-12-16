// @generated wudysoft-api — /api/ai/whatsgpt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/whatsgpt",
  name: "whatsgpt",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Whatsgpt",
  kind: "text",
  resp: ["id", "model", "created", "content", "finish_reason"]
};

export default {
  name: "whatsgpt",
  aliases: [],
  description: "Whatsgpt (API ai)",
  example: "whatsgpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
