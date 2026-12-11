// @generated wudysoft-api — /api/ai/santriai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/santriai",
  name: "santriai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Santriai"
};

export default {
  name: "santriai",
  aliases: [],
  description: "Santriai (API ai)",
  example: "santriai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
