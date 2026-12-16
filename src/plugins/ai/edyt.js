// @generated wudysoft-api — /api/ai/edyt
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/edyt",
  name: "edyt",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Edyt",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "edyt",
  aliases: [],
  description: "Edyt (API ai)",
  example: "edyt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
