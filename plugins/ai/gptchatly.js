// @generated wudysoft-api — /api/ai/gptchatly
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gptchatly",
  name: "gptchatly",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Gptchatly",
  kind: "text",
  resp: ["text", "type"]
};

export default {
  name: "gptchatly",
  aliases: [],
  description: "Gptchatly (API ai)",
  example: "gptchatly <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
