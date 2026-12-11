// @generated wudysoft-api — /api/ai/aibanana-chat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aibanana-chat",
  name: "aibanana-chat",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aibanana Chat",
  kind: "data",
  resp: ["result", "history", "status", "timestamp", "error"]
};

export default {
  name: "aibanana-chat",
  aliases: ["aibananachat"],
  description: "Aibanana Chat (API ai)",
  example: "aibanana-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
