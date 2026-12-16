// @generated wudysoft-api — /api/search/storyset
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/storyset",
  name: "storyset",
  params: ["query"],
  required: [],
  primary: "query",
  image: null,
  title: "Storyset",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "storyset",
  aliases: [],
  description: "Storyset (API search)",
  example: "storyset <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
