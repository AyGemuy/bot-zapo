// @generated wudysoft-api — /api/ai/deepart (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/deepart",
  name: "deepart",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Deepart"
};

export default {
  name: "deepart",
  aliases: [],
  description: "Deepart (API ai)",
  example: "deepart <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
