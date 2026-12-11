// @generated wudysoft-api — /api/search/musicgateway (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/musicgateway",
  name: "musicgateway",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail"],
  primary: null,
  image: null,
  title: "Musicgateway",
  resp: ["status", "action"]
};

export default {
  name: "musicgateway",
  aliases: [],
  description: "Musicgateway (API search)",
  example: "musicgateway",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
