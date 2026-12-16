// @generated wudysoft-api — /api/ai/toonmix (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/toonmix",
  name: "toonmix",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Toonmix"
};

export default {
  name: "toonmix",
  aliases: [],
  description: "Toonmix (API ai)",
  example: "toonmix <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
