// @generated wudysoft-api — /api/ai/teach-anything
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/teach-anything",
  name: "teach-anything",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Teach Anything",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "teach-anything",
  aliases: ["teachanything"],
  description: "Teach Anything (API ai)",
  example: "teach-anything <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
