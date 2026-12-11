// @generated wudysoft-api — /api/ai/magicstudio (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/magicstudio",
  name: "magicstudio",
  params: ["action"],
  required: ["action"],
  actions: ["erase", "bg", "art", "convert"],
  primary: null,
  image: null,
  title: "Magicstudio"
};

export default {
  name: "magicstudio",
  aliases: [],
  description: "Magicstudio (API ai)",
  example: "magicstudio",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
