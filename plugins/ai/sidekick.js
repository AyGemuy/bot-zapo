// @generated wudysoft-api — /api/ai/sidekick (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/sidekick",
  name: "sidekick",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Sidekick"
};

export default {
  name: "sidekick",
  aliases: [],
  description: "Sidekick (API ai)",
  example: "sidekick <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
