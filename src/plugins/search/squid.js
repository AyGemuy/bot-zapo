// @generated wudysoft-api — /api/search/squid (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/squid","name":"squid","params":["action","q","input","quality","isAlbum"],"required":[],"actions":["search","download"],"options":{"action":["search","download"]},"primary":"q","image":null,"title":"Squid","kind":"text","resp":["content"]};

export default {
  name: "squid",
  aliases: [],
  description: "Squid (API search)",
  example: "squid <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
