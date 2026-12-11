// @generated wudysoft-api — /api/ai/askaiquestions (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/askaiquestions",
  name: "askaiquestions",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Askaiquestions"
};

export default {
  name: "askaiquestions",
  aliases: [],
  description: "Askaiquestions (API ai)",
  example: "askaiquestions <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
