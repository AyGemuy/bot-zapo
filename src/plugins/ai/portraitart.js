// @generated wudysoft-api — /api/ai/portrait-art (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/portrait-art","name":"portraitart","params":["action","prompt","imageUrl"],"required":["action"],"actions":["portrait","enhance","prompter"],"primary":"prompt","image":"imageUrl","title":"Portrait Art"};

export default {
  name: "portraitart",
  aliases: ["portrait-art"],
  description: "Portrait Art (API ai)",
  example: "portraitart <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
