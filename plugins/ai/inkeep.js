// @generated wudysoft-api — /api/ai/inkeep (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/inkeep",
  name: "inkeep",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Inkeep"
};

export default {
  name: "inkeep",
  aliases: [],
  description: "Inkeep (API ai)",
  example: "inkeep <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
