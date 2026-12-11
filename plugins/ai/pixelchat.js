// @generated wudysoft-api — /api/ai/pixelchat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pixelchat",
  name: "pixelchat",
  params: ["action"],
  required: ["action"],
  actions: ["search", "chat", "character"],
  primary: null,
  image: null,
  title: "Pixelchat"
};

export default {
  name: "pixelchat",
  aliases: [],
  description: "Pixelchat (API ai)",
  example: "pixelchat",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
