// @generated wudysoft-api — /api/ai/idea-generator
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/idea-generator",
  name: "idea-generator",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Idea Generator",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "idea-generator",
  aliases: ["ideagenerator"],
  description: "Idea Generator (API ai)",
  example: "idea-generator <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
