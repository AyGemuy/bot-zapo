// @generated wudysoft-api — /api/ai/portrait-art (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/portrait-art","name":"portrait-art","params":["action","prompt","imageUrl"],"required":["action"],"actions":["portrait","enhance","prompter"],"options":{"action":["portrait","enhance","prompter"]},"primary":"prompt","image":"imageUrl","title":"Portrait Art"};

export default {
  name: "portrait-art",
  aliases: ["portraitart"],
  description: "Portrait Art (API ai)",
  example: "portrait-art <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
