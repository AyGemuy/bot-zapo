// @generated wudysoft-api — /api/ai/vizify
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/vizify",
  name: "vizify",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Vizify",
  kind: "data",
  resp: ["result", "tools", "info", "error"]
};

export default {
  name: "vizify",
  aliases: [],
  description: "Vizify (API ai)",
  example: "vizify <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
