// @generated wudysoft-api — /api/ai/sahabat-ai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/sahabat-ai",
  name: "sahabat-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Sahabat Ai",
  kind: "data",
  resp: ["result", "conversation_id", "message_id", "sources", "chunks"]
};

export default {
  name: "sahabat-ai",
  aliases: ["sahabatai"],
  description: "Sahabat Ai (API ai)",
  example: "sahabat-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
