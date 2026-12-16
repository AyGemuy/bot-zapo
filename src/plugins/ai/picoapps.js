// @generated wudysoft-api — /api/ai/picoapps (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/picoapps",
  name: "picoapps",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Picoapps"
};

export default {
  name: "picoapps",
  aliases: [],
  description: "Picoapps (API ai)",
  example: "picoapps <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
