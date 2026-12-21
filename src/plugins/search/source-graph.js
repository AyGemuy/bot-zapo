// @generated wudysoft-api — /api/search/source-graph (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/source-graph","name":"source-graph","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Source Graph"};

export default {
  name: "source-graph",
  aliases: ["sourcegraph"],
  description: "Source Graph (API search)",
  example: "source-graph <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
