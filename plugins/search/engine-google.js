// @generated wudysoft-api — /api/search/engine/google
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/engine/google",
  name: "engine-google",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Engine Google",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "engine-google",
  aliases: ["enginegoogle"],
  description: "Engine Google (API search)",
  example: "engine-google <prompt>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
