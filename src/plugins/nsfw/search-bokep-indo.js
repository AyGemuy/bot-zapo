// @generated wudysoft-api — /api/nsfw/search/bokep-indo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/search/bokep-indo","name":"search-bokep-indo","params":["action","query"],"required":[],"primary":"query","image":null,"title":"Search Bokep Indo","resp":["videoSrc"]};

export default {
  name: "search-bokep-indo",
  aliases: ["searchbokepindo"],
  description: "Search Bokep Indo (API nsfw)",
  example: "search-bokep-indo <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
