// @generated wudysoft-api — /api/ai/pageon (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pageon",
  name: "pageon",
  params: ["action"],
  required: ["action"],
  actions: ["models", "chat"],
  primary: null,
  image: null,
  title: "Pageon",
  resp: ["action"]
};

export default {
  name: "pageon",
  aliases: [],
  description: "Pageon (API ai)",
  example: "pageon",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
