// @generated wudysoft-api — /api/ai/picasso-ia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/picasso-ia","name":"picasso-ia","params":["prompt","imageUrl"],"required":[],"primary":"prompt","image":"imageUrl","title":"Picasso Ia","resp":["success","error"]};

export default {
  name: "picasso-ia",
  aliases: ["picassoia"],
  description: "Picasso Ia (API ai)",
  example: "picasso-ia <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
