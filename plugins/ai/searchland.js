// @generated wudysoft-api — /api/ai/searchland
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/searchland",
  name: "searchland",
  params: ["prompt", "action"],
  required: ["prompt", "action"],
  primary: "prompt",
  image: null,
  title: "Searchland",
  kind: "data",
  resp: ["success", "result"]
};

export default {
  name: "searchland",
  aliases: [],
  description: "Searchland (API ai)",
  example: "searchland <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
