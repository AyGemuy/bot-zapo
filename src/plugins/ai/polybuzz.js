// @generated wudysoft-api — /api/ai/polybuzz
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/polybuzz",
  name: "polybuzz",
  params: ["action", "prompt"],
  required: [],
  actions: ["search", "chat"],
  primary: "prompt",
  image: null,
  title: "Polybuzz",
  kind: "data",
  resp: ["success", "result"]
};

export default {
  name: "polybuzz",
  aliases: [],
  description: "Polybuzz (API ai)",
  example: "polybuzz <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
