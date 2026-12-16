// @generated wudysoft-api — /api/ai/groq
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/groq",
  name: "groq",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Groq",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "groq",
  aliases: [],
  description: "Groq (API ai)",
  example: "groq <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
