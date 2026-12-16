// @generated wudysoft-api — /api/ai/crushchat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/crushchat",
  name: "crushchat",
  params: ["action"],
  required: ["action"],
  actions: ["search", "chat", "image"],
  primary: null,
  image: null,
  title: "Crushchat"
};

export default {
  name: "crushchat",
  aliases: [],
  description: "Crushchat (API ai)",
  example: "crushchat",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
