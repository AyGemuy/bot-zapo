// @generated wudysoft-api — /api/search/baoyue
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/baoyue",
  name: "baoyue",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Baoyue",
  kind: "data",
  resp: ["result", "error"]
};

export default {
  name: "baoyue",
  aliases: [],
  description: "Baoyue (API search)",
  example: "baoyue <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
