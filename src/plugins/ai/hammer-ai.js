// @generated wudysoft-api — /api/ai/hammer-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/hammer-ai","name":"hammer-ai","params":["action","prompt","query"],"required":["action"],"actions":["chat","search"],"options":{"action":["chat","search"]},"primary":"prompt","image":null,"title":"Hammer Ai"};

export default {
  name: "hammer-ai",
  aliases: ["hammerai"],
  description: "Hammer Ai (API ai)",
  example: "hammer-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
