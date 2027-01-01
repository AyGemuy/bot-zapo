// @generated wudysoft-api — /api/search/spotify (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/spotify","name":"search-spotify","versions":[1,2,3],"params":["action","query","type","limit","url","q","id","key","api_key"],"required":[],"actions":["search","track","tracks"],"options":{"action":["search","track","tracks"]},"primary":"query","image":null,"title":"Spotify","resp":["status","action"]};

export default {
  name: "search-spotify",
  aliases: ["searchspotify"],
  description: "Spotify (API search) · 3 versi",
  example: "search-spotify <query> --v 3",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
