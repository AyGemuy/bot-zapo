// @generated wudysoft-api — /api/ai/just-ai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/just-ai",
  name: "just-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Just Ai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "just-ai",
  aliases: ["justai"],
  description: "Just Ai (API ai)",
  example: "just-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
