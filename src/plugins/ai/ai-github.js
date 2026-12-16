// @generated wudysoft-api — /api/ai/github
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/github",
  name: "ai-github",
  params: ["prompt", "model", "system"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Github",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "ai-github",
  aliases: ["aigithub"],
  description: "Github (API ai)",
  example: "ai-github <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
