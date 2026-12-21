// @generated wudysoft-api — /api/ai/magicly (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/magicly","name":"magicly","params":["action","prompt"],"required":["action"],"actions":["generate","trending"],"options":{"action":["generate","trending"]},"primary":"prompt","image":null,"title":"Magicly"};

export default {
  name: "magicly",
  aliases: [],
  description: "Magicly (API ai)",
  example: "magicly <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
