// @generated wudysoft-api — /api/ai/aski (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/aski","name":"aski","params":["action"],"required":["action"],"actions":["chat","models","hs","init"],"options":{"action":["chat","models","hs","init"]},"primary":null,"image":null,"title":"Aski","resp":["action"]};

export default {
  name: "aski",
  aliases: [],
  description: "Aski (API ai)",
  example: "aski",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
