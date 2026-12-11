// @generated wudysoft-api — /api/ai/copilot
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/copilot",
  name: "copilot",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Copilot",
  kind: "data",
  resp: ["status", "result"]
};

export default {
  name: "copilot",
  aliases: [],
  description: "Copilot (API ai)",
  example: "copilot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
