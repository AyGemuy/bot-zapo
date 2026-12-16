// @generated wudysoft-api — /api/ai/moshiai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/moshiai",
  name: "moshiai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Moshiai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "moshiai",
  aliases: [],
  description: "Moshiai (API ai)",
  example: "moshiai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
