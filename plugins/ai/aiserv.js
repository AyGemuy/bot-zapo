// @generated wudysoft-api — /api/ai/aiserv
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aiserv",
  name: "aiserv",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aiserv",
  kind: "data",
  resp: ["result", "history", "token", "info"]
};

export default {
  name: "aiserv",
  aliases: [],
  description: "Aiserv (API ai)",
  example: "aiserv <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
