// @generated wudysoft-api — /api/ai/runpod (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/runpod",
  name: "runpod",
  params: ["action"],
  required: ["action"],
  actions: ["models", "generate", "status"],
  primary: null,
  image: null,
  title: "Runpod",
  resp: ["status", "action"]
};

export default {
  name: "runpod",
  aliases: [],
  description: "Runpod (API ai)",
  example: "runpod",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
