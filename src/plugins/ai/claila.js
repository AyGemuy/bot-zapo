// @generated wudysoft-api — /api/ai/claila (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/claila",
  name: "claila",
  params: ["action"],
  required: ["action"],
  actions: ["txt2img", "img2img"],
  primary: null,
  image: null,
  title: "Claila"
};

export default {
  name: "claila",
  aliases: [],
  description: "Claila (API ai)",
  example: "claila",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
