// @generated wudysoft-api — /api/ai/ibbo
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ibbo","name":"ai-ibbo","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ibbo","kind":"data","resp":["status","result","error"]};

export default {
  name: "ai-ibbo",
  aliases: ["aiibbo"],
  description: "Ibbo (API ai)",
  example: "ai-ibbo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
