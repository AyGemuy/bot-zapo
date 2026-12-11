// @generated wudysoft-api — /api/anime/kurogaze
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/kurogaze",
  name: "kurogaze",
  params: ["action", "query", "url", "page"],
  required: [],
  actions: ["search", "details", "download", "schedule", "ongoing"],
  primary: "query",
  image: null,
  title: "Kurogaze",
  kind: "data",
  resp: ["success", "code", "result"]
};

export default {
  name: "kurogaze",
  aliases: [],
  description: "Kurogaze (API anime)",
  example: "kurogaze <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
