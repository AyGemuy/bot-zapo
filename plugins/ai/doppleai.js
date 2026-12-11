// @generated wudysoft-api — /api/ai/doppleai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/doppleai",
  name: "doppleai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Doppleai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "doppleai",
  aliases: [],
  description: "Doppleai (API ai)",
  example: "doppleai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
