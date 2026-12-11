// @generated wudysoft-api — /api/ai/claude
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/claude",
  name: "claude",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Claude",
  kind: "text",
  resp: [
    "success",
    "conversationId",
    "text",
    "chunks",
    "assistantUUID",
    "humanUUID",
    "state",
    "error"
  ]
};

export default {
  name: "claude",
  aliases: [],
  description: "Claude (API ai)",
  example: "claude <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
