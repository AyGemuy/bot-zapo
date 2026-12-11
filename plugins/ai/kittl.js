// @generated wudysoft-api — /api/ai/kittl (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/kittl",
  name: "kittl",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Kittl"
};

export default {
  name: "kittl",
  aliases: [],
  description: "Kittl (API ai)",
  example: "kittl <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
