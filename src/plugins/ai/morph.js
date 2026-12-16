// @generated wudysoft-api — /api/ai/morph (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/morph",
  name: "morph",
  params: ["action"],
  required: ["action"],
  actions: [
    "reg_dev",
    "list_morph",
    "list_video",
    "morph",
    "video",
    "chk_video",
    "edit",
    "retake",
    "enhance"
  ],
  primary: null,
  image: null,
  title: "Morph",
  resp: ["action"]
};

export default {
  name: "morph",
  aliases: [],
  description: "Morph (API ai)",
  example: "morph",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
