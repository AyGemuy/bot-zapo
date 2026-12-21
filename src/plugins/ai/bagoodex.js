// @generated wudysoft-api — /api/ai/bagoodex (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/bagoodex","name":"bagoodex","params":["action","prompt"],"required":[],"actions":["chat","image"],"options":{"action":["chat","image"]},"primary":"prompt","image":null,"title":"Bagoodex"};

export default {
  name: "bagoodex",
  aliases: [],
  description: "Bagoodex (API ai)",
  example: "bagoodex <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
