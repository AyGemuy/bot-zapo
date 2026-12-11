// @generated wudysoft-api — /api/ai/lefi
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/lefi",
  name: "lefi",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Lefi",
  kind: "data",
  resp: ["result", "state", "saved"]
};

export default {
  name: "lefi",
  aliases: [],
  description: "Lefi (API ai)",
  example: "lefi <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
