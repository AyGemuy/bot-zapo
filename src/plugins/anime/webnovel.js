// @generated wudysoft-api — /api/anime/webnovel
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/webnovel",
  name: "webnovel",
  params: ["action"],
  required: ["action"],
  actions: ["hot", "rank", "search", "detail", "chapter"],
  primary: null,
  image: null,
  title: "Webnovel",
  kind: "data",
  resp: ["status", "action", "result"]
};

export default {
  name: "webnovel",
  aliases: [],
  description: "Webnovel (API anime)",
  example: "webnovel",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
