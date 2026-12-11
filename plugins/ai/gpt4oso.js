// @generated wudysoft-api — /api/ai/gpt4oso
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gpt4oso",
  name: "gpt4oso",
  params: ["type", "prompt", "conversationId", "sessionId", "fileContent"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Gpt4oso",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "gpt4oso",
  aliases: [],
  description: "Gpt4oso (API ai)",
  example: "gpt4oso <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
