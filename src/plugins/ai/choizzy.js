// @generated wudysoft-api — /api/ai/choizzy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/choizzy",
  name: "choizzy",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Choizzy",
  resp: ["success", "uid", "error", "info", "credits"]
};

export default {
  name: "choizzy",
  aliases: [],
  description: "Choizzy (API ai)",
  example: "choizzy <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
