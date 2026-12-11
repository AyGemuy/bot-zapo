// @generated wudysoft-api — /api/ai/elway
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/elway",
  name: "elway",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Elway",
  kind: "data",
  resp: ["error", "result", "status", "history"]
};

export default {
  name: "elway",
  aliases: [],
  description: "Elway (API ai)",
  example: "elway <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
