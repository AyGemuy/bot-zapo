// @generated wudysoft-api — /api/ai/createimg (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/createimg",
  name: "createimg",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Createimg"
};

export default {
  name: "createimg",
  aliases: [],
  description: "Createimg (API ai)",
  example: "createimg <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
