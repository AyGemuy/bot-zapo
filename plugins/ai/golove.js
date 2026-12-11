// @generated wudysoft-api — /api/ai/golove (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/golove",
  name: "golove",
  params: ["action"],
  required: ["action"],
  actions: ["model", "chat"],
  primary: null,
  image: null,
  title: "Golove"
};

export default {
  name: "golove",
  aliases: [],
  description: "Golove (API ai)",
  example: "golove",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
