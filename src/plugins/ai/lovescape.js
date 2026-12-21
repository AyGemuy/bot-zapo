// @generated wudysoft-api — /api/ai/love-scape (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/love-scape","name":"lovescape","params":["action","prompt"],"required":["action"],"actions":["chat","image","discover","category"],"primary":"prompt","image":null,"title":"Love Scape"};

export default {
  name: "lovescape",
  aliases: ["love-scape"],
  description: "Love Scape (API ai)",
  example: "lovescape <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
