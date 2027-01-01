// @generated wudysoft-api — /api/search/pinterest (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/pinterest","name":"search-pinterest","versions":[1,2],"params":["action","query","username","url","q","limit"],"required":["action"],"actions":["search","profile","download","videos","gifs","stalk","board","visual"],"options":{"action":["search","profile","download","videos","gifs","stalk","board","visual"]},"primary":"query","image":null,"title":"Pinterest","resp":["action"]};

export default {
  name: "search-pinterest",
  aliases: ["searchpinterest"],
  description: "Pinterest (API search) · 2 versi",
  example: "search-pinterest <query> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
