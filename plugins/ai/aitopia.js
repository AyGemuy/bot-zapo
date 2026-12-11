// @generated wudysoft-api — /api/ai/aitopia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aitopia",
  name: "aitopia",
  params: ["action"],
  required: ["action"],
  actions: ["models", "generate", "status"],
  primary: null,
  image: null,
  title: "Aitopia",
  resp: ["status", "action"]
};

export default {
  name: "aitopia",
  aliases: [],
  description: "Aitopia (API ai)",
  example: "aitopia",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
