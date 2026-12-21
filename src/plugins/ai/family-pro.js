// @generated wudysoft-api — /api/ai/family-pro
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/family-pro","name":"family-pro","params":[],"required":[],"primary":null,"image":null,"title":"Family Pro","kind":"data","resp":["success","validation","output","isStreaming","taskStatus","data","error"]};

export default {
  name: "family-pro",
  aliases: ["familypro"],
  description: "Family Pro (API ai)",
  example: "family-pro",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
