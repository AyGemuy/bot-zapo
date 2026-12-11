// @generated wudysoft-api — /api/ai/hika (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/hika",
  name: "hika",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Hika"
};

export default {
  name: "hika",
  aliases: [],
  description: "Hika (API ai)",
  example: "hika",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
