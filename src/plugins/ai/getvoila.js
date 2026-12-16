// @generated wudysoft-api — /api/ai/getvoila
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/getvoila",
  name: "getvoila",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Getvoila",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "getvoila",
  aliases: [],
  description: "Getvoila (API ai)",
  example: "getvoila <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
