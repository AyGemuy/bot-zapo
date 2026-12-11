// @generated wudysoft-api — /api/ai/fantoraai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/fantoraai",
  name: "fantoraai",
  params: ["action"],
  required: ["action"],
  actions: [
    "tryon",
    "txt2img",
    "img2img",
    "imgedit",
    "txt2logo",
    "txt2poster",
    "img2poster",
    "faceswap",
    "img2vid"
  ],
  primary: null,
  image: null,
  title: "Fantoraai"
};

export default {
  name: "fantoraai",
  aliases: [],
  description: "Fantoraai (API ai)",
  example: "fantoraai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
