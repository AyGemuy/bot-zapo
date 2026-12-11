// @generated wudysoft-api — /api/search/design
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/design",
  name: "design",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Design",
  kind: "data",
  resp: ["status", "total_search_result", "current_result_count", "result"]
};

export default {
  name: "design",
  aliases: [],
  description: "Design (API search)",
  example: "design <prompt>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
