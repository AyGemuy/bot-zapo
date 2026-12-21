// @generated wudysoft-api — /api/gpt/toolbot
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"gpt/toolbot","name":"toolbot","params":["prompt","desire"],"required":["desire"],"primary":"desire","image":null,"title":"Toolbot","kind":"data","resp":["result"]};

export default {
  name: "toolbot",
  aliases: [],
  description: "Toolbot (API gpt)",
  example: "toolbot <desire>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
