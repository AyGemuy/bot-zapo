// @generated wudysoft-api — /api/ai/feelbetterbot
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/feelbetterbot",
  name: "feelbetterbot",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Feelbetterbot",
  kind: "data",
  resp: ["status", "result", "memory"]
};

export default {
  name: "feelbetterbot",
  aliases: [],
  description: "Feelbetterbot (API ai)",
  example: "feelbetterbot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
