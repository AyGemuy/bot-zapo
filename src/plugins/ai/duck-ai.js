// @generated wudysoft-api — /api/ai/duck-ai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/duck-ai",
  name: "duck-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Duck Ai",
  kind: "data",
  resp: ["status", "result", "state", "data", "chunks", "error"]
};

export default {
  name: "duck-ai",
  aliases: ["duckai"],
  description: "Duck Ai (API ai)",
  example: "duck-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
