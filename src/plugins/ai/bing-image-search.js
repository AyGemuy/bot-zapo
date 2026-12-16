// @generated wudysoft-api — /api/ai/bing/image/search
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/bing/image/search",
  name: "bing-image-search",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Bing Image Search",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "bing-image-search",
  aliases: ["bingimagesearch"],
  description: "Bing Image Search (API ai)",
  example: "bing-image-search <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
