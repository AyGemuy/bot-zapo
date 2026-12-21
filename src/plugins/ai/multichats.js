// @generated wudysoft-api — /api/ai/multi-chats
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/multi-chats","name":"multichats","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Multi Chats","kind":"data","resp":["status","result","chunks","state"]};

export default {
  name: "multichats",
  aliases: ["multi-chats"],
  description: "Multi Chats (API ai)",
  example: "multichats <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
