// @generated wudysoft-api — /api/ai/easemate (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/easemate",
  name: "easemate",
  params: ["action"],
  required: ["action"],
  actions: ["models", "chat", "generate"],
  primary: null,
  image: null,
  title: "Easemate",
  resp: ["status", "action"]
};

export default {
  name: "easemate",
  aliases: [],
  description: "Easemate (API ai)",
  example: "easemate",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
