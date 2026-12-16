// @generated wudysoft-api — /api/ai/deepenglish
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/deepenglish",
  name: "deepenglish",
  params: ["prompt", "instruction"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Deepenglish",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "deepenglish",
  aliases: [],
  description: "Deepenglish (API ai)",
  example: "deepenglish <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
