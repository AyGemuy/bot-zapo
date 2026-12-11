// @generated wudysoft-api — /api/ai/grsai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/grsai",
  name: "grsai",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "draw", "nano", "sora", "veo", "flux", "imagen", "result"],
  primary: null,
  image: null,
  title: "Grsai"
};

export default {
  name: "grsai",
  aliases: [],
  description: "Grsai (API ai)",
  example: "grsai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
