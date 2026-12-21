// @generated wudysoft-api — /api/ai/ai-melody
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-melody","name":"aimelody","params":[],"required":[],"primary":null,"image":null,"title":"Ai Melody","kind":"data","resp":["success","error","data","detail"]};

export default {
  name: "aimelody",
  aliases: ["ai-melody"],
  description: "Ai Melody (API ai)",
  example: "aimelody",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
