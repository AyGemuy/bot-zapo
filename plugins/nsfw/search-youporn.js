// @generated wudysoft-api — /api/nsfw/search/youporn
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/search/youporn",
  name: "search-youporn",
  params: ["q", "id", "action"],
  required: ["action"],
  primary: "q",
  image: null,
  title: "Search Youporn",
  kind: "video",
  resp: ["results", "videoUrl"]
};

export default {
  name: "search-youporn",
  aliases: ["searchyouporn"],
  description: "Search Youporn (API nsfw)",
  example: "search-youporn <q>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
