// @generated wudysoft-api — /api/ai/mangii (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/mangii",
  name: "mangii",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Mangii"
};

export default {
  name: "mangii",
  aliases: [],
  description: "Mangii (API ai)",
  example: "mangii <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
