// @generated wudysoft-api — /api/ai/honey (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/honey","name":"honey","params":["action","host","keyword","prompt"],"required":["action"],"actions":["search","chat"],"options":{"action":["search","chat"]},"primary":"prompt","image":null,"title":"Honey"};

export default {
  name: "honey",
  aliases: [],
  description: "Honey (API ai)",
  example: "honey <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
