// @generated wudysoft-api — /api/ai/proprofs (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/proprofs",
  name: "proprofs",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Proprofs"
};

export default {
  name: "proprofs",
  aliases: [],
  description: "Proprofs (API ai)",
  example: "proprofs <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
