// @generated wudysoft-api — /api/ai/hyper
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/hyper",
  name: "hyper",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Hyper",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "hyper",
  aliases: [],
  description: "Hyper (API ai)",
  example: "hyper <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
