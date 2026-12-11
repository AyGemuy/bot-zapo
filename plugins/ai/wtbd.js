// @generated wudysoft-api — /api/ai/wtbd
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/wtbd",
  name: "wtbd",
  params: ["prompt", "model"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Wtbd",
  kind: "data",
  resp: ["success", "data", "status", "error"]
};

export default {
  name: "wtbd",
  aliases: [],
  description: "Wtbd (API ai)",
  example: "wtbd <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
