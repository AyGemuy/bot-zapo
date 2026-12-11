// @generated wudysoft-api — /api/anime/zerochan
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/zerochan",
  name: "zerochan",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Zerochan",
  kind: "data",
  resp: ["query", "carousel", "results", "total", "limit"]
};

export default {
  name: "zerochan",
  aliases: [],
  description: "Zerochan (API anime)",
  example: "zerochan <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
