// @generated wudysoft-api — /api/ai/gainai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gainai",
  name: "gainai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Gainai",
  resp: ["mp3"]
};

export default {
  name: "gainai",
  aliases: [],
  description: "Gainai (API ai)",
  example: "gainai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
