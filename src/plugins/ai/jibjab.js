// @generated wudysoft-api — /api/ai/jibjab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/jibjab",
  name: "jibjab",
  params: ["action"],
  required: ["action"],
  actions: ["search", "generate"],
  primary: null,
  image: null,
  title: "Jibjab"
};

export default {
  name: "jibjab",
  aliases: [],
  description: "Jibjab (API ai)",
  example: "jibjab",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
