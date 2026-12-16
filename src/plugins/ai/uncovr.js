// @generated wudysoft-api — /api/ai/uncovr (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/uncovr",
  name: "uncovr",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Uncovr"
};

export default {
  name: "uncovr",
  aliases: [],
  description: "Uncovr (API ai)",
  example: "uncovr <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
