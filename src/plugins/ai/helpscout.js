// @generated wudysoft-api — /api/ai/helpscout
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/helpscout",
  name: "helpscout",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Helpscout",
  kind: "text",
  resp: ["answer", "sources", "sessionId"]
};

export default {
  name: "helpscout",
  aliases: [],
  description: "Helpscout (API ai)",
  example: "helpscout <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
