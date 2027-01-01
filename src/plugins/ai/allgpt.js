// @generated wudysoft-api — /api/ai/allgpt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/allgpt","name":"allgpt","params":["action","q","raw"],"required":["action"],"actions":["models","model","providers","pricing","credits","chat","compare","image","transcribe"],"options":{"action":["models","model","providers","pricing","credits","chat","compare","image","transcribe"]},"primary":"q","image":null,"title":"Allgpt","resp":["action"]};

export default {
  name: "allgpt",
  aliases: [],
  description: "Allgpt (API ai)",
  example: "allgpt <q>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
