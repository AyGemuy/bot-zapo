// @generated wudysoft-api — /api/ai/overchat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/overchat",
  name: "overchat",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Overchat"
};

export default {
  name: "overchat",
  aliases: [],
  description: "Overchat (API ai)",
  example: "overchat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
