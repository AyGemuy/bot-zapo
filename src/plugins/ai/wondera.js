// @generated wudysoft-api — /api/ai/wondera (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/wondera",
  name: "wondera",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Wondera",
  resp: ["id", "name"]
};

export default {
  name: "wondera",
  aliases: [],
  description: "Wondera (API ai)",
  example: "wondera <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
