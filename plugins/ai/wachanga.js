// @generated wudysoft-api — /api/ai/wachanga (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/wachanga",
  name: "wachanga",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Wachanga",
  resp: ["history", "token", "model", "mode"]
};

export default {
  name: "wachanga",
  aliases: [],
  description: "Wachanga (API ai)",
  example: "wachanga <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
