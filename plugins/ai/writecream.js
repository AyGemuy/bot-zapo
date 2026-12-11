// @generated wudysoft-api — /api/ai/writecream (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/writecream",
  name: "writecream",
  params: ["prompt", "system", "messages"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Writecream"
};

export default {
  name: "writecream",
  aliases: [],
  description: "Writecream (API ai)",
  example: "writecream <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
