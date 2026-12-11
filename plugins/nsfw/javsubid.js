// @generated wudysoft-api — /api/nsfw/javsubid (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/javsubid",
  name: "javsubid",
  params: ["action"],
  required: ["action"],
  actions: [
    "home",
    "category_list",
    "category_detail",
    "search",
    "detail",
    "actor_list",
    "actor_detail",
    "tag_list",
    "tag_detail",
    "studio_list",
    "studio_detail"
  ],
  primary: null,
  image: null,
  title: "Javsubid",
  resp: ["status", "action"]
};

export default {
  name: "javsubid",
  aliases: [],
  description: "Javsubid (API nsfw)",
  example: "javsubid",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
