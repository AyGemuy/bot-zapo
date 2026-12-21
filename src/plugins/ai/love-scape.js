// @generated wudysoft-api — /api/ai/love-scape (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/love-scape","name":"love-scape","params":["action","prompt"],"required":["action"],"actions":["chat","image","discover","category"],"options":{"action":["chat","image","discover","category"]},"primary":"prompt","image":null,"title":"Love Scape"};

export default {
  name: "love-scape",
  aliases: ["lovescape"],
  description: "Love Scape (API ai)",
  example: "love-scape <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
