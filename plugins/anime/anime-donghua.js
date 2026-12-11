// @generated wudysoft-api — /api/anime/donghua
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/donghua",
  name: "anime-donghua",
  params: ["query", "action", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Donghua",
  kind: "data",
  resp: ["creator", "status", "msg", "data"]
};

export default {
  name: "anime-donghua",
  aliases: ["animedonghua"],
  description: "Donghua (API anime)",
  example: "anime-donghua <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
