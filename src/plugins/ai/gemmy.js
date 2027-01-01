// @generated wudysoft-api — /api/ai/gemmy
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/gemmy","name":"gemmy","params":["action","prompt","email","password","base_url","api_key","id_token","token","refresh_token","timeout_ms","refreshToken","q","text","sse","model","visibility","chat_id","chatId","message_id","messageId","aspect_ratio","aspectRatio","images","image","url","img","raw"],"required":["action"],"actions":["chat","image","edit_image","credits","models","signup","signin","refresh"],"options":{"action":["chat","image","edit_image","credits","models","signup","signin","refresh"]},"primary":"prompt","image":"image","title":"Gemmy","kind":"data","resp":["action","status","result"]};

export default {
  name: "gemmy",
  aliases: [],
  description: "Gemmy (API ai)",
  example: "gemmy <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
