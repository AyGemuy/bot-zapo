// @generated wudysoft-api — /api/ai/picassoia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/picassoia",
  name: "picassoia",
  params: ["prompt", "imageUrl"],
  required: [],
  primary: "prompt",
  image: "imageUrl",
  title: "Picassoia",
  resp: ["success", "error"]
};

export default {
  name: "picassoia",
  aliases: [],
  description: "Picassoia (API ai)",
  example: "picassoia <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
