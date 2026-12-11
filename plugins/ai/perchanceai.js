// @generated wudysoft-api — /api/ai/perchanceai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/perchanceai",
  name: "perchanceai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Perchanceai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "perchanceai",
  aliases: [],
  description: "Perchanceai (API ai)",
  example: "perchanceai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
