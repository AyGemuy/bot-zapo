// @generated wudysoft-api — /api/ai/cf (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/cf",
  name: "cf",
  params: ["prompt", "messages"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Cf"
};

export default {
  name: "cf",
  aliases: [],
  description: "Cf (API ai)",
  example: "cf <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
