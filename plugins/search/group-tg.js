// @generated wudysoft-api — /api/search/group-tg
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/group-tg",
  name: "group-tg",
  versions: [1, 2, 3, 4, 5, 6],
  params: ["action", "query"],
  required: [],
  actions: ["search", "detail", "feed", "recent"],
  primary: "query",
  image: null,
  title: "Group Tg",
  kind: "image",
  resp: [
    "success",
    "query",
    "limit",
    "detail",
    "count",
    "results",
    "error",
    "title",
    "image",
    "alt",
    "type",
    "user_count"
  ]
};

export default {
  name: "group-tg",
  aliases: ["grouptg"],
  description: "Group Tg (API search) · 6 versi",
  example: "group-tg <query> --v 6",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
