// @generated wudysoft-api — /api/ai/pageon (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pageon","name":"pageon","params":["action","prompt","messages"],"required":["action"],"actions":["models","chat"],"options":{"action":["models","chat"]},"primary":"prompt","image":null,"title":"Pageon","resp":["action"]};

export default {
  name: "pageon",
  aliases: [],
  description: "Pageon (API ai)",
  example: "pageon <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
