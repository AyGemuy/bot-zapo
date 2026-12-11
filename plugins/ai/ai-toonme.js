// @generated wudysoft-api — /api/ai/toonme (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/toonme",
  name: "ai-toonme",
  params: ["action"],
  required: ["action"],
  actions: ["models", "styles", "txt2img", "img2img", "txt2vid", "img2vid", "status"],
  primary: null,
  image: null,
  title: "Toonme"
};

export default {
  name: "ai-toonme",
  aliases: ["aitoonme"],
  description: "Toonme (API ai)",
  example: "ai-toonme",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
