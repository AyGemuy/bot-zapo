// @generated wudysoft-api — /api/ai/ezmaker
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ezmaker",
  name: "ezmaker",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Ezmaker",
  kind: "data",
  resp: ["success", "error", "url"]
};

export default {
  name: "ezmaker",
  aliases: [],
  description: "Ezmaker (API ai)",
  example: "ezmaker <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
