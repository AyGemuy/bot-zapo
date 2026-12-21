// @generated wudysoft-api — /api/ai/flipped-chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/flipped-chat","name":"flipped-chat","params":["action","query","prompt"],"required":["action"],"actions":["search","chat"],"options":{"action":["search","chat"]},"primary":"prompt","image":null,"title":"Flipped Chat","resp":["status","action"]};

export default {
  name: "flipped-chat",
  aliases: ["flippedchat"],
  description: "Flipped Chat (API ai)",
  example: "flipped-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
