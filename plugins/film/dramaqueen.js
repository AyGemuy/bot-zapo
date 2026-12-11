// @generated wudysoft-api — /api/film/dramaqueen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/dramaqueen",
  name: "dramaqueen",
  params: ["action"],
  required: ["action"],
  actions: [
    "upcoming",
    "list",
    "by_genre",
    "recommend",
    "actors",
    "detail",
    "ep_detail",
    "related",
    "actor_detail",
    "history",
    "popular",
    "search",
    "filter",
    "stats",
    "dh_list",
    "dh_detail",
    "dh_popular",
    "dh_ep",
    "dh_search"
  ],
  primary: null,
  image: null,
  title: "Dramaqueen"
};

export default {
  name: "dramaqueen",
  aliases: [],
  description: "Dramaqueen (API film)",
  example: "dramaqueen",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
