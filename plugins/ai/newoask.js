// @generated wudysoft-api — /api/ai/newoask (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/newoask",
  name: "newoask",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Newoask"
};

export default {
  name: "newoask",
  aliases: [],
  description: "Newoask (API ai)",
  example: "newoask <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
