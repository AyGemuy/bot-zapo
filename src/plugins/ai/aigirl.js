// @generated wudysoft-api — /api/ai/aigirl (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/aigirl","name":"aigirl","params":["action","prompt","query"],"required":["action"],"actions":["chat","search"],"options":{"action":["chat","search"]},"primary":"prompt","image":null,"title":"Aigirl"};

export default {
  name: "aigirl",
  aliases: [],
  description: "Aigirl (API ai)",
  example: "aigirl <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
