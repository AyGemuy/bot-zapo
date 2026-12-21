// @generated wudysoft-api — /api/ai/ai-person
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-person","name":"ai-person","params":["userMessage","systemMessage","assistantMessage","characterId","system","assistant","prompt","id"],"required":["userMessage"],"primary":"userMessage","image":null,"title":"Ai Person","kind":"data","resp":["result"]};

export default {
  name: "ai-person",
  aliases: ["aiperson"],
  description: "Ai Person (API ai)",
  example: "ai-person <userMessage>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
