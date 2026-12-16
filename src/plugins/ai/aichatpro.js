// @generated wudysoft-api — /api/ai/aichatpro
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aichatpro",
  name: "aichatpro",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aichatpro",
  kind: "data",
  resp: ["status", "result", "chunks", "token"]
};

export default {
  name: "aichatpro",
  aliases: [],
  description: "Aichatpro (API ai)",
  example: "aichatpro <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
