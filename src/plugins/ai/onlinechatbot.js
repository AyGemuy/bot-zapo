// @generated wudysoft-api — /api/ai/online-chatbot
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/online-chatbot","name":"onlinechatbot","params":["action","characterName","prompt","userQuestion"],"required":["action"],"actions":["getCharacters","chat","create"],"primary":"prompt","image":null,"title":"Online Chatbot","kind":"data","resp":["result"]};

export default {
  name: "onlinechatbot",
  aliases: ["online-chatbot"],
  description: "Online Chatbot (API ai)",
  example: "onlinechatbot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
