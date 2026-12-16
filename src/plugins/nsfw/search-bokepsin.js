// @generated wudysoft-api — /api/nsfw/search/bokepsin (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/search/bokepsin",
  name: "search-bokepsin",
  params: ["action", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Search Bokepsin",
  resp: ["videoSrc"]
};

export default {
  name: "search-bokepsin",
  aliases: ["searchbokepsin"],
  description: "Search Bokepsin (API nsfw)",
  example: "search-bokepsin <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
