// @generated wudysoft-api — /api/ai/chatday
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatday","name":"ai-chatday","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Chatday","kind":"data","resp":["status","result","chunks","models","state"]};

export default {
  name: "ai-chatday",
  aliases: ["aichatday"],
  description: "Chatday (API ai)",
  example: "ai-chatday <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
