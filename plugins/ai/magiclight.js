// @generated wudysoft-api — /api/ai/magiclight (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/magiclight",
  name: "magiclight",
  params: ["action"],
  required: ["action"],
  actions: ["register", "video", "image", "audio", "enhance", "status", "list_key", "del_key"],
  primary: null,
  image: null,
  title: "Magiclight"
};

export default {
  name: "magiclight",
  aliases: [],
  description: "Magiclight (API ai)",
  example: "magiclight",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
