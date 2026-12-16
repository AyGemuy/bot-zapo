// @generated wudysoft-api — /api/ai/imgcreatorai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/imgcreatorai",
  name: "imgcreatorai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Imgcreatorai"
};

export default {
  name: "imgcreatorai",
  aliases: [],
  description: "Imgcreatorai (API ai)",
  example: "imgcreatorai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
