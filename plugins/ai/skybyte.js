// @generated wudysoft-api — /api/ai/skybyte
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/skybyte",
  name: "skybyte",
  params: ["prompt", "systemMessage", "temperature", "top_p"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Skybyte",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "skybyte",
  aliases: [],
  description: "Skybyte (API ai)",
  example: "skybyte <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
