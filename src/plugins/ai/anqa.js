// @generated wudysoft-api — /api/ai/anqa
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/anqa",
  name: "anqa",
  params: ["prompt", "model"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Anqa",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "anqa",
  aliases: [],
  description: "Anqa (API ai)",
  example: "anqa <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
