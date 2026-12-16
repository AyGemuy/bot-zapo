// @generated wudysoft-api — /api/ai/begamob (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/begamob",
  name: "begamob",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Begamob",
  resp: ["status", "error", "suggest", "history", "model", "models"]
};

export default {
  name: "begamob",
  aliases: [],
  description: "Begamob (API ai)",
  example: "begamob <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
