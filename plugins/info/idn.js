// @generated wudysoft-api — /api/news/idn (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/idn",
  name: "idn",
  params: ["action"],
  required: ["action"],
  actions: [
    "get_streams",
    "stream_detail",
    "search_it",
    "get_news",
    "f_profile",
    "f_streams",
    "f_headline",
    "f_related",
    "f_top_all",
    "f_top_slug",
    "f_lives",
    "f_plus",
    "f_categories",
    "detailed",
    "search",
    "rec_article",
    "rec_quiz",
    "search_country",
    "search_province",
    "search_city",
    "live_categories",
    "create_room",
    "end_live",
    "live_room",
    "live_stat",
    "live_rooms",
    "refresh_entity",
    "scheduled_lives",
    "share_live",
    "start_live",
    "streamer_entity",
    "toggle_reminder",
    "delete_live",
    "articles_legacy",
    "articles",
    "quizzes",
    "highlights",
    "topics",
    "save_topic",
    "article",
    "inc_view",
    "inc_share",
    "non_crawled_article"
  ],
  primary: null,
  image: null,
  title: "Idn",
  resp: ["action"]
};

export default {
  name: "idn",
  aliases: [],
  description: "Idn (API news)",
  example: "idn",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
