// @generated wudysoft-api — /api/ai/artvibe
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/artvibe","name":"artvibe","params":["action","text","prompt"],"required":["action"],"actions":["cfg","config","rec","recommend","tr","translate","sug","suggestion","gen","generate"],"primary":"prompt","image":null,"title":"Artvibe","kind":"image"};

export default {
  name: "artvibe",
  aliases: [],
  description: "Artvibe (API ai)",
  example: "artvibe <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
