// @generated wudysoft-api — /api/ai/mikasa
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/mikasa",
  name: "mikasa",
  params: ["prompt", "custom"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Mikasa",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "mikasa",
  aliases: [],
  description: "Mikasa (API ai)",
  example: "mikasa <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
