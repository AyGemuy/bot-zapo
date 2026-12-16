// @generated wudysoft-api — /api/gpt/bestim
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "gpt/bestim",
  name: "bestim",
  params: ["prompt", "type", "assistant"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Bestim",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "bestim",
  aliases: [],
  description: "Bestim (API gpt)",
  example: "bestim <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
