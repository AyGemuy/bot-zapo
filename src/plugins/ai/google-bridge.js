// @generated wudysoft-api — /api/ai/google-bridge
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/google-bridge",
  name: "google-bridge",
  params: ["prompt", "book_id", "conversation_id"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Google Bridge",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "google-bridge",
  aliases: ["googlebridge"],
  description: "Google Bridge (API ai)",
  example: "google-bridge <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
