// @generated wudysoft-api — /api/ai/turbo-chat
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/turbo-chat","name":"turbochat","params":["prompt","type"],"required":["prompt"],"primary":"prompt","image":null,"title":"Turbo Chat","kind":"image","resp":["result","base64","type","error"]};

export default {
  name: "turbochat",
  aliases: ["turbo-chat"],
  description: "Turbo Chat (API ai)",
  example: "turbochat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
