// @generated wudysoft-api — /api/tools/web/open-graph (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/open-graph","name":"web-open-graph","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Web Open Graph"};

export default {
  name: "web-open-graph",
  aliases: ["webopengraph"],
  description: "Web Open Graph (API tools)",
  example: "web-open-graph <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
