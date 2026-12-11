// @generated wudysoft-api — /api/ai/replicate (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/replicate",
  name: "replicate",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Replicate"
};

export default {
  name: "replicate",
  aliases: [],
  description: "Replicate (API ai)",
  example: "replicate <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
