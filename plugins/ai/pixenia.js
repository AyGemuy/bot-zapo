// @generated wudysoft-api — /api/ai/pixenia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pixenia",
  name: "pixenia",
  params: ["action"],
  required: ["action"],
  actions: ["styles", "generate"],
  primary: null,
  image: null,
  title: "Pixenia"
};

export default {
  name: "pixenia",
  aliases: [],
  description: "Pixenia (API ai)",
  example: "pixenia",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
