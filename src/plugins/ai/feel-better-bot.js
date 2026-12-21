// @generated wudysoft-api — /api/ai/feel-better-bot
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/feel-better-bot","name":"feel-better-bot","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Feel Better Bot","kind":"data","resp":["status","result","memory"]};

export default {
  name: "feel-better-bot",
  aliases: ["feelbetterbot"],
  description: "Feel Better Bot (API ai)",
  example: "feel-better-bot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
