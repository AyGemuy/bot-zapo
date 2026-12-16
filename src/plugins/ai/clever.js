// @generated wudysoft-api — /api/ai/clever (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/clever",
  name: "clever",
  params: ["action"],
  required: ["action"],
  actions: ["generate", "search"],
  primary: null,
  image: null,
  title: "Clever"
};

export default {
  name: "clever",
  aliases: [],
  description: "Clever (API ai)",
  example: "clever",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
