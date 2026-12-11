// @generated wudysoft-api — /api/ai/flux-1 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/flux-1",
  name: "flux-1",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Flux 1"
};

export default {
  name: "flux-1",
  aliases: ["flux1"],
  description: "Flux 1 (API ai)",
  example: "flux-1 <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
