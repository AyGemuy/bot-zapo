// @generated wudysoft-api — /api/ai/concise
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/concise",
  name: "concise",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Concise",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "concise",
  aliases: [],
  description: "Concise (API ai)",
  example: "concise <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
