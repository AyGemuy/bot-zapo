// @generated wudysoft-api — /api/ai/darkai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/darkai",
  name: "darkai",
  params: ["prompt", "model"],
  required: ["prompt", "model"],
  primary: "prompt",
  image: null,
  title: "Darkai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "darkai",
  aliases: [],
  description: "Darkai (API ai)",
  example: "darkai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
