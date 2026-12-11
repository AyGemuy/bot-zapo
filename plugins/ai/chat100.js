// @generated wudysoft-api — /api/ai/chat100
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chat100",
  name: "chat100",
  params: ["prompt", "sessionId", "location"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Chat100",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "chat100",
  aliases: [],
  description: "Chat100 (API ai)",
  example: "chat100 <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
