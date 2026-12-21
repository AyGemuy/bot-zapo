// @generated wudysoft-api — /api/ai/scnet (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/scnet","name":"scnet","params":["query","model"],"required":["query"],"primary":"query","image":null,"title":"Scnet","kind":"text","resp":["response"]};

export default {
  name: "scnet",
  aliases: [],
  description: "Scnet (API ai)",
  example: "scnet <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
