// @generated wudysoft-api — /api/ai/cloudchat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/cloudchat",
  name: "cloudchat",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Cloudchat"
};

export default {
  name: "cloudchat",
  aliases: [],
  description: "Cloudchat (API ai)",
  example: "cloudchat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
