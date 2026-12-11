// @generated wudysoft-api — /api/ai/h2o (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/h2o",
  name: "h2o",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "H2o"
};

export default {
  name: "h2o",
  aliases: [],
  description: "H2o (API ai)",
  example: "h2o <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
