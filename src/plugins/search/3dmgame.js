// @generated wudysoft-api — /api/search/3dmgame
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/3dmgame",
  name: "3dmgame",
  params: ["action", "query", "id"],
  required: [],
  primary: "query",
  image: null,
  title: "3dmgame",
  kind: "data",
  resp: ["results"]
};

export default {
  name: "3dmgame",
  aliases: [],
  description: "3dmgame (API search)",
  example: "3dmgame <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
