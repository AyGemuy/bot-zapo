// @generated wudysoft-api — /api/nsfw/search/xgroovy
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/search/xgroovy",
  name: "search-xgroovy",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Search Xgroovy",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "search-xgroovy",
  aliases: ["searchxgroovy"],
  description: "Search Xgroovy (API nsfw)",
  example: "search-xgroovy",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
