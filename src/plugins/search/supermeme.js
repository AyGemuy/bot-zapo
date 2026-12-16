// @generated wudysoft-api — /api/search/supermeme
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/supermeme",
  name: "supermeme",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Supermeme",
  kind: "data",
  resp: ["result", "token"]
};

export default {
  name: "supermeme",
  aliases: [],
  description: "Supermeme (API search)",
  example: "supermeme <prompt>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
