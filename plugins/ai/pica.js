// @generated wudysoft-api — /api/ai/pica (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pica",
  name: "pica",
  params: ["action"],
  required: [],
  actions: ["chat", "styles", "image", "status"],
  primary: null,
  image: null,
  title: "Pica"
};

export default {
  name: "pica",
  aliases: [],
  description: "Pica (API ai)",
  example: "pica",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
