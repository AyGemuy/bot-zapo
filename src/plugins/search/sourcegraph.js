// @generated wudysoft-api — /api/search/source-graph (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/source-graph","name":"sourcegraph","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Source Graph"};

export default {
  name: "sourcegraph",
  aliases: ["source-graph"],
  description: "Source Graph (API search)",
  example: "sourcegraph <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
