// @generated wudysoft-api — /api/ai/dreamify (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/dreamify",
  name: "dreamify",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Dreamify",
  resp: ["success", "error"]
};

export default {
  name: "dreamify",
  aliases: [],
  description: "Dreamify (API ai)",
  example: "dreamify",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
