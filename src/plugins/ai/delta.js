// @generated wudysoft-api — /api/ai/delta (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/delta",
  name: "delta",
  params: ["action"],
  required: [],
  primary: null,
  image: null,
  title: "Delta"
};

export default {
  name: "delta",
  aliases: [],
  description: "Delta (API ai)",
  example: "delta",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
