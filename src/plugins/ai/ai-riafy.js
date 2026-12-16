// @generated wudysoft-api — /api/ai/riafy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/riafy",
  name: "ai-riafy",
  params: ["action"],
  required: ["action"],
  actions: [
    "get_styles",
    "dreamer",
    "raphael",
    "age_portrait",
    "baby_face",
    "hair_style",
    "couple_face_swap",
    "portrait",
    "color_changer",
    "decrypt_payload"
  ],
  primary: null,
  image: null,
  title: "Riafy"
};

export default {
  name: "ai-riafy",
  aliases: ["airiafy"],
  description: "Riafy (API ai)",
  example: "ai-riafy",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
