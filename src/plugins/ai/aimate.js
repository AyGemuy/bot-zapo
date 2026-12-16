// @generated wudysoft-api — /api/ai/aimate (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aimate",
  name: "aimate",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aimate"
};

export default {
  name: "aimate",
  aliases: [],
  description: "Aimate (API ai)",
  example: "aimate <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
