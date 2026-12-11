// @generated wudysoft-api — /api/ai/sup-ai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/sup-ai",
  name: "sup-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Sup Ai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "sup-ai",
  aliases: ["supai"],
  description: "Sup Ai (API ai)",
  example: "sup-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
