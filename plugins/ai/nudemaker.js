// @generated wudysoft-api — /api/ai/nudemaker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/nudemaker",
  name: "nudemaker",
  params: ["image"],
  required: ["image"],
  primary: null,
  image: "image",
  title: "Nudemaker"
};

export default {
  name: "nudemaker",
  aliases: [],
  description: "Nudemaker (API ai)",
  example: "nudemaker",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
