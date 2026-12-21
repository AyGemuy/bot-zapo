// @generated wudysoft-api — /api/ai/novaapp (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/novaapp","name":"novaapp","params":["action","prompt"],"required":["action"],"actions":["chat","generate"],"options":{"action":["chat","generate"]},"primary":"prompt","image":null,"title":"Novaapp","resp":["status","action"]};

export default {
  name: "novaapp",
  aliases: [],
  description: "Novaapp (API ai)",
  example: "novaapp <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
