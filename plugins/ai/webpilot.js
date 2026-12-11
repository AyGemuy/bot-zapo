// @generated wudysoft-api — /api/ai/webpilot
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/webpilot",
  name: "webpilot",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Webpilot",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "webpilot",
  aliases: [],
  description: "Webpilot (API ai)",
  example: "webpilot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
