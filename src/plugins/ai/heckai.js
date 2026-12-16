// @generated wudysoft-api — /api/ai/heckai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/heckai",
  name: "heckai",
  params: ["action"],
  required: ["action"],
  actions: ["models", "chat"],
  primary: null,
  image: null,
  title: "Heckai"
};

export default {
  name: "heckai",
  aliases: [],
  description: "Heckai (API ai)",
  example: "heckai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
