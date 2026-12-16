// @generated wudysoft-api — /api/ai/startnest (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/startnest",
  name: "startnest",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "image"],
  primary: null,
  image: null,
  title: "Startnest"
};

export default {
  name: "startnest",
  aliases: [],
  description: "Startnest (API ai)",
  example: "startnest",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
