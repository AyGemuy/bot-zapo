// @generated wudysoft-api — /api/ai/phototoanime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/phototoanime",
  name: "phototoanime",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Phototoanime"
};

export default {
  name: "phototoanime",
  aliases: [],
  description: "Phototoanime (API ai)",
  example: "phototoanime <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
