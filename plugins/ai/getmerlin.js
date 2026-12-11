// @generated wudysoft-api — /api/ai/getmerlin (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/getmerlin",
  name: "getmerlin",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Getmerlin"
};

export default {
  name: "getmerlin",
  aliases: [],
  description: "Getmerlin (API ai)",
  example: "getmerlin <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
