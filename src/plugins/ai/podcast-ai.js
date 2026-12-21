// @generated wudysoft-api — /api/ai/podcast-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/podcast-ai","name":"podcast-ai","params":["action","prompt","query"],"required":["action"],"actions":["chat","search"],"options":{"action":["chat","search"]},"primary":"prompt","image":null,"title":"Podcast Ai"};

export default {
  name: "podcast-ai",
  aliases: ["podcastai"],
  description: "Podcast Ai (API ai)",
  example: "podcast-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
