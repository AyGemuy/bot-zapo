// @generated wudysoft-api — /api/ai/dola (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/dola",
  name: "dola",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Dola"
};

export default {
  name: "dola",
  aliases: [],
  description: "Dola (API ai)",
  example: "dola",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
