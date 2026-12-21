// @generated wudysoft-api — /api/ai/char-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/char-ai","name":"char-ai","params":["action","query","prompt"],"required":["action"],"actions":["search","chat"],"options":{"action":["search","chat"]},"primary":"prompt","image":null,"title":"Char Ai","resp":["status","action"]};

export default {
  name: "char-ai",
  aliases: ["charai"],
  description: "Char Ai (API ai)",
  example: "char-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
