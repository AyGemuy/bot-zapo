// @generated wudysoft-api — /api/ai/sticky (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/sticky",
  name: "sticky",
  params: ["action"],
  required: [],
  actions: ["generate", "sticky"],
  primary: null,
  image: null,
  title: "Sticky"
};

export default {
  name: "sticky",
  aliases: [],
  description: "Sticky (API ai)",
  example: "sticky",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
