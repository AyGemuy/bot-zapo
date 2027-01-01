// @generated wudysoft-api — /api/ai/textie
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/textie","name":"ai-textie","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Textie","kind":"data","resp":["status","result","chunks"]};

export default {
  name: "ai-textie",
  aliases: ["aitextie"],
  description: "Textie (API ai)",
  example: "ai-textie <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
