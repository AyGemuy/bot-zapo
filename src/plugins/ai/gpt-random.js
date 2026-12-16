// @generated wudysoft-api — /api/gpt/random
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "gpt/random",
  name: "gpt-random",
  params: ["action", "prompt", "url", "type"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Random",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "gpt-random",
  aliases: ["gptrandom"],
  description: "Random (API gpt)",
  example: "gpt-random <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
