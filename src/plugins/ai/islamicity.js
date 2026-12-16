// @generated wudysoft-api — /api/ai/islamicity (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/islamicity",
  name: "islamicity",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Islamicity"
};

export default {
  name: "islamicity",
  aliases: [],
  description: "Islamicity (API ai)",
  example: "islamicity <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
