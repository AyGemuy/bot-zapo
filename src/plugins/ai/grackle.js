// @generated wudysoft-api — /api/ai/grackle (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/grackle",
  name: "grackle",
  params: ["messages"],
  required: ["messages"],
  primary: "messages",
  image: null,
  title: "Grackle"
};

export default {
  name: "grackle",
  aliases: [],
  description: "Grackle (API ai)",
  example: "grackle <messages>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
