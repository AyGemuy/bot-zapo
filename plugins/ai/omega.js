// @generated wudysoft-api — /api/ai/omega
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/omega",
  name: "omega",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Omega",
  kind: "text",
  resp: [
    "error",
    "question",
    "prohibited",
    "title",
    "imageQuery",
    "answer",
    "sections",
    "model",
    "tokens",
    "success",
    "timestamp"
  ]
};

export default {
  name: "omega",
  aliases: [],
  description: "Omega (API ai)",
  example: "omega <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
