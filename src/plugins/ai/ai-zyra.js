// @generated wudysoft-api — /api/ai/zyra
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/zyra","name":"ai-zyra","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Zyra","kind":"data","resp":["status","result","chunks","history"]};

export default {
  name: "ai-zyra",
  aliases: ["aizyra"],
  description: "Zyra (API ai)",
  example: "ai-zyra <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
