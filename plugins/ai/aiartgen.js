// @generated wudysoft-api — /api/ai/aiartgen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aiartgen",
  name: "aiartgen",
  params: ["action"],
  required: ["action"],
  actions: ["generate", "status"],
  primary: null,
  image: null,
  title: "Aiartgen",
  resp: ["status", "action"]
};

export default {
  name: "aiartgen",
  aliases: [],
  description: "Aiartgen (API ai)",
  example: "aiartgen",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
