// @generated wudysoft-api — /api/ai/loqal (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/loqal","name":"loqal","params":["action","prompt","state","media"],"required":["action"],"actions":["chat","generate","init"],"primary":"prompt","image":null,"title":"Loqal","resp":["action"]};

export default {
  name: "loqal",
  aliases: [],
  description: "Loqal (API ai)",
  example: "loqal <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
