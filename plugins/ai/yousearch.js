// @generated wudysoft-api — /api/ai/yousearch (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/yousearch",
  name: "yousearch",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Yousearch"
};

export default {
  name: "yousearch",
  aliases: [],
  description: "Yousearch (API ai)",
  example: "yousearch <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
