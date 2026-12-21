// @generated wudysoft-api — /api/ai/heckai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/heckai","name":"heckai","params":["action","prompt"],"required":["action"],"actions":["models","chat"],"options":{"action":["models","chat"]},"primary":"prompt","image":null,"title":"Heckai"};

export default {
  name: "heckai",
  aliases: [],
  description: "Heckai (API ai)",
  example: "heckai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
