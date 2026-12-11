// @generated wudysoft-api — /api/ai/deepinfra
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/deepinfra",
  name: "deepinfra",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Deepinfra",
  kind: "data",
  resp: ["result", "error", "availableModels", "array_stream", "details"]
};

export default {
  name: "deepinfra",
  aliases: [],
  description: "Deepinfra (API ai)",
  example: "deepinfra <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
