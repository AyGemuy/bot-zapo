// @generated wudysoft-api — /api/anime/kusonime
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/kusonime",
  name: "kusonime",
  params: ["query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Kusonime",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "kusonime",
  aliases: [],
  description: "Kusonime (API anime)",
  example: "kusonime <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
