// @generated wudysoft-api — /api/ai/char-cafe (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/char-cafe","name":"char-cafe","params":["action","query","prompt"],"required":["action"],"actions":["search","chat"],"options":{"action":["search","chat"]},"primary":"prompt","image":null,"title":"Char Cafe","resp":["action","status"]};

export default {
  name: "char-cafe",
  aliases: ["charcafe"],
  description: "Char Cafe (API ai)",
  example: "char-cafe <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
