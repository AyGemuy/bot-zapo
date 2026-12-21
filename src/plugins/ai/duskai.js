// @generated wudysoft-api — /api/ai/duskai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/duskai","name":"duskai","params":["action","query","prompt"],"required":["action"],"actions":["search","chat"],"options":{"action":["search","chat"]},"primary":"prompt","image":null,"title":"Duskai","resp":["action"]};

export default {
  name: "duskai",
  aliases: [],
  description: "Duskai (API ai)",
  example: "duskai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
