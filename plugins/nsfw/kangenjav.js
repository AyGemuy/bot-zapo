// @generated wudysoft-api — /api/nsfw/kangenjav (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/kangenjav",
  name: "kangenjav",
  params: ["action"],
  required: ["action"],
  actions: [
    "home",
    "popular",
    "search",
    "detail",
    "actor_list",
    "actor_detail",
    "genre_list",
    "year_list",
    "list_jav"
  ],
  primary: null,
  image: null,
  title: "Kangenjav",
  resp: ["status", "action"]
};

export default {
  name: "kangenjav",
  aliases: [],
  description: "Kangenjav (API nsfw)",
  example: "kangenjav",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
