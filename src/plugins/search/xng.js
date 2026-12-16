// @generated wudysoft-api — /api/search/xng
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/xng",
  name: "xng",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Xng",
  kind: "data",
  resp: ["results"]
};

export default {
  name: "xng",
  aliases: [],
  description: "Xng (API search)",
  example: "xng <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
