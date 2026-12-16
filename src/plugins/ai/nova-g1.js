// @generated wudysoft-api — /api/ai/nova-g1 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/nova-g1",
  name: "nova-g1",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Nova G1"
};

export default {
  name: "nova-g1",
  aliases: ["novag1"],
  description: "Nova G1 (API ai)",
  example: "nova-g1 <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
