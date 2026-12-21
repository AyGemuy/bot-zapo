// @generated wudysoft-api — /api/ai/wsup (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/wsup","name":"wsup","params":["action","prompt","query"],"required":["action"],"actions":["chat","search"],"options":{"action":["chat","search"]},"primary":"prompt","image":null,"title":"Wsup"};

export default {
  name: "wsup",
  aliases: [],
  description: "Wsup (API ai)",
  example: "wsup <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
