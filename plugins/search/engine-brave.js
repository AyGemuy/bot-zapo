// @generated wudysoft-api — /api/search/engine/brave
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/engine/brave",
  name: "engine-brave",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Engine Brave",
  kind: "data",
  resp: ["count", "results", "error"]
};

export default {
  name: "engine-brave",
  aliases: ["enginebrave"],
  description: "Engine Brave (API search)",
  example: "engine-brave <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
