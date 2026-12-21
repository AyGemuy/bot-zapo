// @generated wudysoft-api — /api/ai/family-pro
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/family-pro","name":"familypro","params":[],"required":[],"primary":null,"image":null,"title":"Family Pro","kind":"data","resp":["success","validation","output","isStreaming","taskStatus","data","error"]};

export default {
  name: "familypro",
  aliases: ["family-pro"],
  description: "Family Pro (API ai)",
  example: "familypro",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
