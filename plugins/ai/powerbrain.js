// @generated wudysoft-api — /api/ai/powerbrain (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/powerbrain",
  name: "powerbrain",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Powerbrain"
};

export default {
  name: "powerbrain",
  aliases: [],
  description: "Powerbrain (API ai)",
  example: "powerbrain <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
