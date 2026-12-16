// @generated wudysoft-api — /api/film/moviebox
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/moviebox",
  name: "moviebox",
  versions: [1, 2],
  params: ["action"],
  required: ["action"],
  actions: [
    "home",
    "search_subj",
    "tabs",
    "everyone_search",
    "trending",
    "detail_rec",
    "detail",
    "play",
    "caption",
    "download",
    "tab_op",
    "ranking",
    "search",
    "search_v2",
    "season",
    "play_info",
    "resource",
    "captions"
  ],
  primary: null,
  image: null,
  title: "Moviebox",
  kind: "data",
  resp: ["action", "data"]
};

export default {
  name: "moviebox",
  aliases: [],
  description: "Moviebox (API film) · 2 versi",
  example: "moviebox --v 2",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
