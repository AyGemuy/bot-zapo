// @generated wudysoft-api — /api/ai/chatevo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatevo",
  name: "chatevo",
  params: ["action"],
  required: ["action"],
  actions: ["models", "generate"],
  primary: null,
  image: null,
  title: "Chatevo"
};

export default {
  name: "chatevo",
  aliases: [],
  description: "Chatevo (API ai)",
  example: "chatevo",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
