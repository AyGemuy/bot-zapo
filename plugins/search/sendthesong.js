// @generated wudysoft-api — /api/search/sendthesong
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/sendthesong",
  name: "sendthesong",
  params: ["name", "page", "limit"],
  required: ["name"],
  primary: "name",
  image: null,
  title: "Sendthesong",
  kind: "text",
  resp: ["status", "message", "data", "total", "page", "limit", "offset"]
};

export default {
  name: "sendthesong",
  aliases: [],
  description: "Sendthesong (API search)",
  example: "sendthesong <name>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
