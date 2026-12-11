// @generated wudysoft-api — /api/ai/truthseek (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/truthseek",
  name: "truthseek",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Truthseek"
};

export default {
  name: "truthseek",
  aliases: [],
  description: "Truthseek (API ai)",
  example: "truthseek <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
