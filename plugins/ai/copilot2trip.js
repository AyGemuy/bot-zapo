// @generated wudysoft-api — /api/ai/copilot2trip
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/copilot2trip",
  name: "copilot2trip",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Copilot2trip",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "copilot2trip",
  aliases: [],
  description: "Copilot2trip (API ai)",
  example: "copilot2trip <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
