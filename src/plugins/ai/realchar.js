// @generated wudysoft-api — /api/ai/realchar (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/realchar",
  name: "realchar",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Realchar"
};

export default {
  name: "realchar",
  aliases: [],
  description: "Realchar (API ai)",
  example: "realchar <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
