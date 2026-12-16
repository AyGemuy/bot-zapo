// @generated wudysoft-api — /api/ai/aiproxy
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aiproxy",
  name: "aiproxy",
  params: ["prompt", "profile", "model"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Aiproxy",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "aiproxy",
  aliases: [],
  description: "Aiproxy (API ai)",
  example: "aiproxy <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
