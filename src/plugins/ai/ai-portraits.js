// @generated wudysoft-api — /api/ai/ai-portraits
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ai-portraits",
  name: "ai-portraits",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Ai Portraits",
  kind: "data",
  resp: ["success", "recordId", "result", "total", "error"]
};

export default {
  name: "ai-portraits",
  aliases: ["aiportraits"],
  description: "Ai Portraits (API ai)",
  example: "ai-portraits <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
