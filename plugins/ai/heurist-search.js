// @generated wudysoft-api — /api/ai/heurist/search
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/heurist/search",
  name: "heurist-search",
  params: ["query", "searchUuid"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Heurist Search",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "heurist-search",
  aliases: ["heuristsearch"],
  description: "Heurist Search (API ai)",
  example: "heurist-search <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
