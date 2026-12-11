// @generated wudysoft-api — /api/ai/earkick (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/earkick",
  name: "earkick",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Earkick"
};

export default {
  name: "earkick",
  aliases: [],
  description: "Earkick (API ai)",
  example: "earkick <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
