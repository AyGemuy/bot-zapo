// @generated wudysoft-api — /api/ai/jeeves (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/jeeves",
  name: "jeeves",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Jeeves"
};

export default {
  name: "jeeves",
  aliases: [],
  description: "Jeeves (API ai)",
  example: "jeeves <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
