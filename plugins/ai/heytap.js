// @generated wudysoft-api — /api/ai/heytap
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/heytap",
  name: "heytap",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Heytap",
  kind: "data",
  resp: ["result", "history"]
};

export default {
  name: "heytap",
  aliases: [],
  description: "Heytap (API ai)",
  example: "heytap <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
