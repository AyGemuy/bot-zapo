// @generated wudysoft-api — /api/ai/photoready
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/photoready",
  name: "photoready",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Photoready",
  kind: "data",
  resp: ["result", "status", "model", "id", "provider", "created", "usage", "timestamp"]
};

export default {
  name: "photoready",
  aliases: [],
  description: "Photoready (API ai)",
  example: "photoready <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
