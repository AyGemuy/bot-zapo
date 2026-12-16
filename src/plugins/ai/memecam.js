// @generated wudysoft-api — /api/ai/memecam (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/memecam",
  name: "memecam",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Memecam"
};

export default {
  name: "memecam",
  aliases: [],
  description: "Memecam (API ai)",
  example: "memecam",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
