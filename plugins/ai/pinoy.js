// @generated wudysoft-api — /api/gpt/pinoy
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "gpt/pinoy",
  name: "pinoy",
  params: ["prompt", "assistant"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Pinoy",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "pinoy",
  aliases: [],
  description: "Pinoy (API gpt)",
  example: "pinoy <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
