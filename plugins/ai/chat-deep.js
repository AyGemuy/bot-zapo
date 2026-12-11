// @generated wudysoft-api — /api/ai/chat-deep
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chat-deep",
  name: "chat-deep",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chat Deep",
  kind: "data",
  resp: ["result", "html", "state", "conversation_id", "usage", "success"]
};

export default {
  name: "chat-deep",
  aliases: ["chatdeep"],
  description: "Chat Deep (API ai)",
  example: "chat-deep <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
