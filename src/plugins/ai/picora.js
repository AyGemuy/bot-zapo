// @generated wudysoft-api — /api/ai/picora (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/picora","name":"picora","params":["action"],"required":["action"],"actions":["styles","home","generate"],"options":{"action":["styles","home","generate"]},"primary":null,"image":null,"title":"Picora","resp":["status","action"]};

export default {
  name: "picora",
  aliases: [],
  description: "Picora (API ai)",
  example: "picora",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
