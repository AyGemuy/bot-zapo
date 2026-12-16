// @generated wudysoft-api — /api/search/sfile
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/sfile",
  name: "search-sfile",
  versions: [1, 2],
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Sfile",
  kind: "data",
  resp: ["result", "total"]
};

export default {
  name: "search-sfile",
  aliases: ["searchsfile"],
  description: "Sfile (API search) · 2 versi",
  example: "search-sfile <query> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
