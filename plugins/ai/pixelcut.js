// @generated wudysoft-api — /api/ai/pixelcut (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pixelcut",
  name: "pixelcut",
  params: ["mode"],
  required: ["mode"],
  primary: "mode",
  image: null,
  title: "Pixelcut"
};

export default {
  name: "pixelcut",
  aliases: [],
  description: "Pixelcut (API ai)",
  example: "pixelcut <mode>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
