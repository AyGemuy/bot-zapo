// @generated wudysoft-api — /api/ai/kieai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/kieai",
  name: "kieai",
  params: ["action"],
  required: ["action"],
  actions: ["generate", "status"],
  primary: null,
  image: null,
  title: "Kieai"
};

export default {
  name: "kieai",
  aliases: [],
  description: "Kieai (API ai)",
  example: "kieai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
