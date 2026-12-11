// @generated wudysoft-api — /api/ai/unlimitedai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/unlimitedai",
  name: "unlimitedai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Unlimitedai",
  kind: "data",
  resp: ["result", "chat_id", "history_count", "mode", "prompt", "aspect_ratio"]
};

export default {
  name: "unlimitedai",
  aliases: [],
  description: "Unlimitedai (API ai)",
  example: "unlimitedai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
