// @generated wudysoft-api — /api/ai/aiphototrend (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aiphototrend",
  name: "aiphototrend",
  params: ["action"],
  required: ["action"],
  actions: ["themes", "profile", "gallery", "generate"],
  primary: null,
  image: null,
  title: "Aiphototrend"
};

export default {
  name: "aiphototrend",
  aliases: [],
  description: "Aiphototrend (API ai)",
  example: "aiphototrend",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
