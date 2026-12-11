// @generated wudysoft-api — /api/ai/vider (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/vider",
  name: "vider",
  params: ["action"],
  required: ["action"],
  actions: ["generate", "status"],
  primary: null,
  image: null,
  title: "Vider"
};

export default {
  name: "vider",
  aliases: [],
  description: "Vider (API ai)",
  example: "vider",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
