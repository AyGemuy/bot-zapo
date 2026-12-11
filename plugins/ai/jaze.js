// @generated wudysoft-api — /api/ai/jaze
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/jaze",
  name: "jaze",
  params: ["action", "model", "prompt", "step"],
  required: ["action"],
  actions: ["chat", "image"],
  primary: "prompt",
  image: null,
  title: "Jaze",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "jaze",
  aliases: [],
  description: "Jaze (API ai)",
  example: "jaze <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
