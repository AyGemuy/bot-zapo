// @generated wudysoft-api — /api/ai/turbo-chat
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/turbo-chat","name":"turbo-chat","params":["prompt","type"],"required":["prompt"],"primary":"prompt","image":null,"title":"Turbo Chat","kind":"data","resp":["result","base64","type","error"]};

export default {
  name: "turbo-chat",
  aliases: ["turbochat"],
  description: "Turbo Chat (API ai)",
  example: "turbo-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
