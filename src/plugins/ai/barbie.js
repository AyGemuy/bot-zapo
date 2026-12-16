// @generated wudysoft-api — /api/ai/barbie (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/barbie",
  name: "barbie",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Barbie"
};

export default {
  name: "barbie",
  aliases: [],
  description: "Barbie (API ai)",
  example: "barbie <url>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
