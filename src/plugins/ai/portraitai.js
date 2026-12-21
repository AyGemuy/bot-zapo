// @generated wudysoft-api — /api/ai/portrait-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/portrait-ai","name":"portraitai","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Portrait Ai","kind":"data","resp":["result","total"]};

export default {
  name: "portraitai",
  aliases: ["portrait-ai"],
  description: "Portrait Ai (API ai)",
  example: "portraitai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
