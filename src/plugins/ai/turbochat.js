// @generated wudysoft-api — /api/ai/turbochat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/turbochat",
  name: "turbochat",
  params: ["prompt", "type"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Turbochat",
  kind: "data",
  resp: ["result", "base64", "type", "error"]
};

export default {
  name: "turbochat",
  aliases: [],
  description: "Turbochat (API ai)",
  example: "turbochat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
