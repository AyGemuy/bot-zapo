// @generated wudysoft-api — /api/nsfw/sameyui
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/sameyui",
  name: "sameyui",
  params: ["action", "query", "sort", "page", "id", "type"],
  required: [],
  actions: ["home", "search", "book", "related"],
  primary: "query",
  image: null,
  title: "Sameyui",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "sameyui",
  aliases: [],
  description: "Sameyui (API nsfw)",
  example: "sameyui <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
