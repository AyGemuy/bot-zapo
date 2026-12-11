// @generated wudysoft-api — /api/ai/aimirror (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aimirror",
  name: "aimirror",
  params: ["action"],
  required: ["action"],
  actions: ["generate", "status"],
  primary: null,
  image: null,
  title: "Aimirror"
};

export default {
  name: "aimirror",
  aliases: [],
  description: "Aimirror (API ai)",
  example: "aimirror",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
