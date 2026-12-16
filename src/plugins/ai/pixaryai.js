// @generated wudysoft-api — /api/ai/pixaryai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pixaryai",
  name: "pixaryai",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Pixaryai",
  resp: ["status", "action"]
};

export default {
  name: "pixaryai",
  aliases: [],
  description: "Pixaryai (API ai)",
  example: "pixaryai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
