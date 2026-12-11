// @generated wudysoft-api — /api/ai/chatart
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatart",
  name: "chatart",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chatart",
  kind: "data",
  resp: [
    "status",
    "error",
    "available",
    "result",
    "chunks",
    "room",
    "model",
    "identity_id",
    "messages",
    "url_id",
    "mode"
  ]
};

export default {
  name: "chatart",
  aliases: [],
  description: "Chatart (API ai)",
  example: "chatart <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
