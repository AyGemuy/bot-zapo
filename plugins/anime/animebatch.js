// @generated wudysoft-api — /api/anime/animebatch
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/animebatch",
  name: "animebatch",
  params: ["search", "url"],
  required: [],
  primary: "url",
  image: null,
  title: "Animebatch",
  kind: "data",
  resp: ["creator", "status", "data", "msg"]
};

export default {
  name: "animebatch",
  aliases: [],
  description: "Animebatch (API anime)",
  example: "animebatch <url>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
