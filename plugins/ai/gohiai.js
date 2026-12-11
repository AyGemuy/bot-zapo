// @generated wudysoft-api — /api/ai/gohiai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gohiai",
  name: "gohiai",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "search"],
  primary: null,
  image: null,
  title: "Gohiai"
};

export default {
  name: "gohiai",
  aliases: [],
  description: "Gohiai (API ai)",
  example: "gohiai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
