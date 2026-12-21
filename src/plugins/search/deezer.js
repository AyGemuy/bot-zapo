// @generated wudysoft-api — /api/search/deezer (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/deezer","name":"deezer","params":["action","q","id","isrc"],"required":[],"actions":["search","track","album","genre","isrc"],"options":{"action":["search","track","album","genre","isrc"]},"primary":"q","image":null,"title":"Deezer"};

export default {
  name: "deezer",
  aliases: [],
  description: "Deezer (API search)",
  example: "deezer <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
