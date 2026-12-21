// @generated wudysoft-api — /api/ai/picasso-ia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/picasso-ia","name":"picassoia","params":["prompt","imageUrl"],"required":[],"primary":"prompt","image":"imageUrl","title":"Picasso Ia","resp":["success","error"]};

export default {
  name: "picassoia",
  aliases: ["picasso-ia"],
  description: "Picasso Ia (API ai)",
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
