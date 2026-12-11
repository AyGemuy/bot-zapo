// @generated wudysoft-api — /api/ai/gempix (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gempix",
  name: "gempix",
  params: ["action"],
  required: ["action"],
  actions: ["generate", "status"],
  primary: null,
  image: null,
  title: "Gempix"
};

export default {
  name: "gempix",
  aliases: [],
  description: "Gempix (API ai)",
  example: "gempix",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
