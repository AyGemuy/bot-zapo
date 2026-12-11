// @generated wudysoft-api — /api/ai/fixo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/fixo",
  name: "fixo",
  params: ["action"],
  required: ["action"],
  actions: ["config", "generate"],
  primary: null,
  image: null,
  title: "Fixo",
  resp: ["action"]
};

export default {
  name: "fixo",
  aliases: [],
  description: "Fixo (API ai)",
  example: "fixo",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
