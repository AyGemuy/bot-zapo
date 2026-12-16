// @generated wudysoft-api — /api/ai/chutes
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chutes",
  name: "chutes",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chutes",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "chutes",
  aliases: [],
  description: "Chutes (API ai)",
  example: "chutes <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
