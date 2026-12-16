// @generated wudysoft-api — /api/info/ai-token (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/ai-token",
  name: "ai-token",
  params: ["text"],
  required: ["text"],
  primary: "text",
  image: null,
  title: "Ai Token",
  resp: [
    "detailedAnalysis",
    "inputTokens",
    "outputTokens",
    "costPerCall",
    "totalCost",
    "inputCost",
    "outputCost",
    "apiCallCost",
    "modelId",
    "numApiCall",
    "originalText"
  ]
};

export default {
  name: "ai-token",
  aliases: ["aitoken"],
  description: "Ai Token (API info)",
  example: "ai-token <text>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
