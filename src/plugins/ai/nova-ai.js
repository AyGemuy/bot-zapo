// @generated wudysoft-api — /api/ai/nova-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/nova-ai","name":"nova-ai","params":["action","prompt","messages"],"required":["action"],"actions":["models","chat"],"options":{"action":["models","chat"]},"primary":"prompt","image":null,"title":"Nova Ai","resp":["status","action"]};

export default {
  name: "nova-ai",
  aliases: ["novaai"],
  description: "Nova Ai (API ai)",
  example: "nova-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
