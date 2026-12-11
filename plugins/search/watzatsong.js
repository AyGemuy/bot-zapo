// @generated wudysoft-api — /api/search/watzatsong (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/watzatsong",
  name: "watzatsong",
  params: ["action"],
  required: ["action"],
  actions: ["home", "search", "detail", "genres", "sorts"],
  primary: null,
  image: null,
  title: "Watzatsong",
  resp: ["status", "action"]
};

export default {
  name: "watzatsong",
  aliases: [],
  description: "Watzatsong (API search)",
  example: "watzatsong",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
