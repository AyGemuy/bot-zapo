// @generated wudysoft-api — /api/ai/vondy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/vondy",
  name: "vondy",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "image"],
  primary: null,
  image: null,
  title: "Vondy"
};

export default {
  name: "vondy",
  aliases: [],
  description: "Vondy (API ai)",
  example: "vondy",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
