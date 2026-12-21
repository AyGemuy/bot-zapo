// @generated wudysoft-api — /api/ai/alice-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/alice-ai","name":"alice-ai","params":["action","query","prompt"],"required":["action"],"actions":["search","chat"],"options":{"action":["search","chat"]},"primary":"prompt","image":null,"title":"Alice Ai"};

export default {
  name: "alice-ai",
  aliases: ["aliceai"],
  description: "Alice Ai (API ai)",
  example: "alice-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
