// @generated wudysoft-api — /api/ai/covergen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/covergen",
  name: "covergen",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Covergen"
};

export default {
  name: "covergen",
  aliases: [],
  description: "Covergen (API ai)",
  example: "covergen <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
