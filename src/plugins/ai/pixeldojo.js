// @generated wudysoft-api — /api/ai/pixeldojo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pixeldojo",
  name: "pixeldojo",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Pixeldojo",
  kind: "text",
  resp: ["error", "message"]
};

export default {
  name: "pixeldojo",
  aliases: [],
  description: "Pixeldojo (API ai)",
  example: "pixeldojo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
