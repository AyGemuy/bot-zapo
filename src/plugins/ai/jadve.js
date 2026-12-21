// @generated wudysoft-api — /api/ai/jadve (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/jadve","name":"jadve","params":["action","prompt"],"required":["action"],"actions":["models","chat"],"options":{"action":["models","chat"]},"primary":"prompt","image":null,"title":"Jadve","resp":["status","action"]};

export default {
  name: "jadve",
  aliases: [],
  description: "Jadve (API ai)",
  example: "jadve <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
