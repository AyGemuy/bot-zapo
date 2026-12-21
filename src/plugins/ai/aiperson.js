// @generated wudysoft-api — /api/ai/ai-person
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-person","name":"aiperson","params":["system","assistant","prompt","id","userMessage"],"required":["userMessage"],"primary":"userMessage","image":null,"title":"Ai Person","kind":"data","resp":["result"]};

export default {
  name: "aiperson",
  aliases: ["ai-person"],
  description: "Ai Person (API ai)",
  example: "aiperson <userMessage>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
