// @generated wudysoft-api — /api/ai/multichatai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/multichatai",
  name: "multichatai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Multichatai",
  kind: "data",
  resp: ["think", "result"]
};

export default {
  name: "multichatai",
  aliases: [],
  description: "Multichatai (API ai)",
  example: "multichatai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
