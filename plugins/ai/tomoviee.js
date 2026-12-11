// @generated wudysoft-api — /api/ai/tomoviee (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/tomoviee",
  name: "tomoviee",
  params: ["action"],
  required: ["action"],
  actions: ["generate", "status"],
  primary: null,
  image: null,
  title: "Tomoviee"
};

export default {
  name: "tomoviee",
  aliases: [],
  description: "Tomoviee (API ai)",
  example: "tomoviee",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
