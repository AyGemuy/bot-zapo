// @generated wudysoft-api — /api/ai/gpt4v
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gpt4v",
  name: "gpt4v",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Gpt4v",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "gpt4v",
  aliases: [],
  description: "Gpt4v (API ai)",
  example: "gpt4v <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
