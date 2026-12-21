// @generated wudysoft-api — /api/ai/botify (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/botify","name":"botify","params":["action","prompt","query"],"required":["action"],"actions":["chat","search"],"options":{"action":["chat","search"]},"primary":"prompt","image":null,"title":"Botify"};

export default {
  name: "botify",
  aliases: [],
  description: "Botify (API ai)",
  example: "botify <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
