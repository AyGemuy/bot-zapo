// @generated wudysoft-api — /api/ai/ghibli-gpt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ghibli-gpt",
  name: "ghibli-gpt",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Ghibli Gpt",
  kind: "text",
  resp: ["success", "message"]
};

export default {
  name: "ghibli-gpt",
  aliases: ["ghibligpt"],
  description: "Ghibli Gpt (API ai)",
  example: "ghibli-gpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
