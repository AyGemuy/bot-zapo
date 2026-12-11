// @generated wudysoft-api — /api/ai/mateai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/mateai",
  name: "mateai",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "image", "video", "status", "search", "list"],
  primary: null,
  image: null,
  title: "Mateai",
  resp: ["action"]
};

export default {
  name: "mateai",
  aliases: [],
  description: "Mateai (API ai)",
  example: "mateai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
