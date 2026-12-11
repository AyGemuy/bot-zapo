// @generated wudysoft-api — /api/ai/vivideo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/vivideo",
  name: "vivideo",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Vivideo"
};

export default {
  name: "vivideo",
  aliases: [],
  description: "Vivideo (API ai)",
  example: "vivideo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
