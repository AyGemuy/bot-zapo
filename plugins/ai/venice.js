// @generated wudysoft-api — /api/ai/venice (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/venice",
  name: "venice",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "image", "prompt_enhance"],
  primary: null,
  image: null,
  title: "Venice"
};

export default {
  name: "venice",
  aliases: [],
  description: "Venice (API ai)",
  example: "venice",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
