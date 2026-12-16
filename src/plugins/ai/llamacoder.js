// @generated wudysoft-api — /api/ai/llamacoder (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/llamacoder",
  name: "llamacoder",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Llamacoder",
  resp: ["error", "models", "chatId", "messageId", "fullCompletion"]
};

export default {
  name: "llamacoder",
  aliases: [],
  description: "Llamacoder (API ai)",
  example: "llamacoder <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
