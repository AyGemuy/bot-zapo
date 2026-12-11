// @generated wudysoft-api — /api/ai/fe-tool
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/fe-tool",
  name: "fe-tool",
  params: ["prompt", "messages", "model", "temperature", "apiKey", "system", "assistant"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Fe Tool",
  kind: "data",
  resp: ["success", "data"]
};

export default {
  name: "fe-tool",
  aliases: ["fetool"],
  description: "Fe Tool (API ai)",
  example: "fe-tool <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
