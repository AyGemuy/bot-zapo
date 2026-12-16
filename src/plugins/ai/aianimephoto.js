// @generated wudysoft-api — /api/ai/aianimephoto (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aianimephoto",
  name: "aianimephoto",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aianimephoto"
};

export default {
  name: "aianimephoto",
  aliases: [],
  description: "Aianimephoto (API ai)",
  example: "aianimephoto <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
