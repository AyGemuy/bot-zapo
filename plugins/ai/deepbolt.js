// @generated wudysoft-api — /api/ai/deepbolt
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/deepbolt",
  name: "deepbolt",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Deepbolt",
  kind: "data",
  resp: ["id", "result"]
};

export default {
  name: "deepbolt",
  aliases: [],
  description: "Deepbolt (API ai)",
  example: "deepbolt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
