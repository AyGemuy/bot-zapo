// @generated wudysoft-api — /api/ai/romanticai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/romanticai",
  name: "romanticai",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "image", "traits", "search", "category"],
  primary: null,
  image: null,
  title: "Romanticai",
  resp: ["status", "action"]
};

export default {
  name: "romanticai",
  aliases: [],
  description: "Romanticai (API ai)",
  example: "romanticai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
