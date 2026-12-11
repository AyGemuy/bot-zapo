// @generated wudysoft-api — /api/ai/moonshot
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/moonshot",
  name: "moonshot",
  params: ["prompt", "model", "system"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Moonshot",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "moonshot",
  aliases: [],
  description: "Moonshot (API ai)",
  example: "moonshot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
