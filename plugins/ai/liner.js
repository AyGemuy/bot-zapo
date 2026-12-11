// @generated wudysoft-api — /api/ai/liner
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/liner",
  name: "liner",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Liner",
  kind: "data",
  resp: [
    "result",
    "traceId",
    "agentMessageId",
    "references",
    "referenceChunks",
    "infoTable",
    "takoResults",
    "raw"
  ]
};

export default {
  name: "liner",
  aliases: [],
  description: "Liner (API ai)",
  example: "liner <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
