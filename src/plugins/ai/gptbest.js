// @generated wudysoft-api — /api/ai/gptbest
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gptbest",
  name: "gptbest",
  params: ["prompt", "input_url"],
  required: ["input_url"],
  primary: "input_url",
  image: null,
  title: "Gptbest",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "gptbest",
  aliases: [],
  description: "Gptbest (API ai)",
  example: "gptbest <input_url>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
