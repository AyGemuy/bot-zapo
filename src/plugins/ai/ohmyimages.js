// @generated wudysoft-api — /api/ai/ohmyimages (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ohmyimages",
  name: "ohmyimages",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Ohmyimages"
};

export default {
  name: "ohmyimages",
  aliases: [],
  description: "Ohmyimages (API ai)",
  example: "ohmyimages <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
