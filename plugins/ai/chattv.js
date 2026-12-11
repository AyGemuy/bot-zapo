// @generated wudysoft-api — /api/ai/chattv
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chattv",
  name: "chattv",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chattv",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "chattv",
  aliases: [],
  description: "Chattv (API ai)",
  example: "chattv <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
