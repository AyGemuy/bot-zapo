// @generated wudysoft-api — /api/ai/exa (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/exa",
  name: "exa",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Exa",
  resp: ["chat"]
};

export default {
  name: "exa",
  aliases: [],
  description: "Exa (API ai)",
  example: "exa <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
