// @generated wudysoft-api — /api/ai/mossai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/mossai",
  name: "mossai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Mossai",
  kind: "data",
  resp: ["result", "sessionId", "userId", "sid"]
};

export default {
  name: "mossai",
  aliases: [],
  description: "Mossai (API ai)",
  example: "mossai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
