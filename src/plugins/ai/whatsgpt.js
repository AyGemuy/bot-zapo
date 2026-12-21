// @generated wudysoft-api — /api/ai/whats-gpt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/whats-gpt","name":"whatsgpt","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Whats Gpt","kind":"text","resp":["id","model","created","content","finish_reason"]};

export default {
  name: "whatsgpt",
  aliases: ["whats-gpt"],
  description: "Whats Gpt (API ai)",
  example: "whatsgpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
