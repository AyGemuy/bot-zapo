// @generated wudysoft-api — /api/search/joox (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/joox","name":"joox","versions":[1],"v":{"1":{"params":["query"],"required":["query"]}},"params":["query"],"required":["query"],"primary":"query","image":null,"title":"Joox"};

export default {
  name: "joox",
  aliases: [],
  description: "Joox (API search) · 1 versi",
  example: "joox <query> --v 1",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
