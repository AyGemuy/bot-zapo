// @generated wudysoft-api — /api/ai/phygital (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/phygital",
  name: "phygital",
  params: ["action"],
  required: ["action"],
  actions: ["credits", "models", "generate"],
  primary: null,
  image: null,
  title: "Phygital",
  resp: ["status", "action"]
};

export default {
  name: "phygital",
  aliases: [],
  description: "Phygital (API ai)",
  example: "phygital",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
