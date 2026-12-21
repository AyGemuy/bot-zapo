// @generated wudysoft-api — /api/ai/ai-chattings (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-chattings","name":"aichattings","params":["action","query","prompt"],"required":["action"],"actions":["search","chat"],"primary":"prompt","image":null,"title":"Ai Chattings"};

export default {
  name: "aichattings",
  aliases: ["ai-chattings"],
  description: "Ai Chattings (API ai)",
  example: "aichattings <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
