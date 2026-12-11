// @generated wudysoft-api — /api/ai/longcat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/longcat",
  name: "longcat",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Longcat",
  resp: ["error"]
};

export default {
  name: "longcat",
  aliases: [],
  description: "Longcat (API ai)",
  example: "longcat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
