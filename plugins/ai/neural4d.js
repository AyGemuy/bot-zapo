// @generated wudysoft-api — /api/ai/neural4d
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/neural4d",
  name: "neural4d",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Neural4d",
  kind: "data",
  resp: ["status", "result", "token"]
};

export default {
  name: "neural4d",
  aliases: [],
  description: "Neural4d (API ai)",
  example: "neural4d <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
