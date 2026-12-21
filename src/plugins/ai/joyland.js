// @generated wudysoft-api — /api/ai/joyland (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/joyland","name":"joyland","params":["action","prompt","query"],"required":["action"],"actions":["chat","search"],"options":{"action":["chat","search"]},"primary":"prompt","image":null,"title":"Joyland"};

export default {
  name: "joyland",
  aliases: [],
  description: "Joyland (API ai)",
  example: "joyland <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
