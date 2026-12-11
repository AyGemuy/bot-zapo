// @generated wudysoft-api — /api/ai/rabbitholes (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/rabbitholes",
  name: "rabbitholes",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Rabbitholes"
};

export default {
  name: "rabbitholes",
  aliases: [],
  description: "Rabbitholes (API ai)",
  example: "rabbitholes <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
