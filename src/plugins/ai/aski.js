// @generated wudysoft-api — /api/ai/aski (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/aski","name":"aski","params":["action","messages","prompt","media","state"],"required":["action"],"actions":["chat","models","hs","init"],"primary":"prompt","image":null,"title":"Aski","resp":["action"]};

export default {
  name: "aski",
  aliases: [],
  description: "Aski (API ai)",
  example: "aski <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
