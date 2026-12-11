// @generated wudysoft-api — /api/ai/britannica
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/britannica",
  name: "britannica",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Britannica",
  kind: "data",
  resp: ["result", "suggest", "step"]
};

export default {
  name: "britannica",
  aliases: [],
  description: "Britannica (API ai)",
  example: "britannica <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
