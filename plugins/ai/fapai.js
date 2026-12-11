// @generated wudysoft-api — /api/ai/fapai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/fapai",
  name: "fapai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Fapai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "fapai",
  aliases: [],
  description: "Fapai (API ai)",
  example: "fapai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
