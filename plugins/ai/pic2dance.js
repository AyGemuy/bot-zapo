// @generated wudysoft-api — /api/ai/pic2dance (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pic2dance",
  name: "pic2dance",
  params: ["action"],
  required: ["action"],
  actions: ["generate", "status"],
  primary: null,
  image: null,
  title: "Pic2dance"
};

export default {
  name: "pic2dance",
  aliases: [],
  description: "Pic2dance (API ai)",
  example: "pic2dance",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
