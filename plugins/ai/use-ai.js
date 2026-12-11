// @generated wudysoft-api — /api/ai/use-ai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/use-ai",
  name: "use-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Use Ai",
  kind: "data",
  resp: ["status", "result", "chunks", "state"]
};

export default {
  name: "use-ai",
  aliases: ["useai"],
  description: "Use Ai (API ai)",
  example: "use-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
