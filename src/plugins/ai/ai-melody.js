// @generated wudysoft-api — /api/ai/ai-melody
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-melody","name":"ai-melody","params":[],"required":[],"primary":null,"image":null,"title":"Ai Melody","kind":"data","resp":["success","error","data","detail"]};

export default {
  name: "ai-melody",
  aliases: ["aimelody"],
  description: "Ai Melody (API ai)",
  example: "ai-melody",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
