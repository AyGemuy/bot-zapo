// @generated wudysoft-api — /api/ai/multi-chats
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/multi-chats","name":"multi-chats","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Multi Chats","kind":"data","resp":["status","result","chunks","state"]};

export default {
  name: "multi-chats",
  aliases: ["multichats"],
  description: "Multi Chats (API ai)",
  example: "multi-chats <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
