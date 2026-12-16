// @generated wudysoft-api — /api/ai/minitoolai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/minitoolai",
  name: "minitoolai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Minitoolai",
  resp: ["error"]
};

export default {
  name: "minitoolai",
  aliases: [],
  description: "Minitoolai (API ai)",
  example: "minitoolai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
