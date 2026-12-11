// @generated wudysoft-api — /api/ai/botify (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/botify",
  name: "botify",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "search"],
  primary: null,
  image: null,
  title: "Botify"
};

export default {
  name: "botify",
  aliases: [],
  description: "Botify (API ai)",
  example: "botify",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
