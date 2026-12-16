// @generated wudysoft-api — /api/nsfw/search/bokepindo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/search/bokepindo",
  name: "search-bokepindo",
  params: ["action", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Search Bokepindo",
  resp: ["videoSrc"]
};

export default {
  name: "search-bokepindo",
  aliases: ["searchbokepindo"],
  description: "Search Bokepindo (API nsfw)",
  example: "search-bokepindo <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
