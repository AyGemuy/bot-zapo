// @generated wudysoft-api — /api/ai/nsfw-ai-chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/nsfw-ai-chat","name":"nsfw-ai-chat","params":["action","id","prompt","messages"],"required":["action"],"actions":["search","detail","chat"],"options":{"action":["search","detail","chat"]},"primary":"prompt","image":null,"title":"Nsfw Ai Chat","resp":["status","action"]};

export default {
  name: "nsfw-ai-chat",
  aliases: [],
  description: "Nsfw Ai Chat (API ai)",
  example: "nsfw-ai-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
