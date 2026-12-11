// @generated wudysoft-api — /api/search/mlbb (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/mlbb",
  name: "search-mlbb",
  versions: [1, 2],
  params: ["query", "action"],
  required: [],
  actions: ["all", "by_name", "by_id", "by_role"],
  primary: "query",
  image: null,
  title: "Mlbb",
  kind: "text",
  resp: [
    "status",
    "title",
    "breadcrumbs",
    "intro",
    "build_variants",
    "items",
    "emblem",
    "battle_spell",
    "skills",
    "author",
    "error",
    "message"
  ]
};

export default {
  name: "search-mlbb",
  aliases: ["searchmlbb"],
  description: "Mlbb (API search) · 2 versi",
  example: "search-mlbb <query> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
