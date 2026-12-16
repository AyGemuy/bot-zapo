// @generated wudysoft-api — /api/search/audio-atlas
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/audio-atlas",
  name: "audio-atlas",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Audio Atlas",
  kind: "data",
  resp: ["total", "result"]
};

export default {
  name: "audio-atlas",
  aliases: ["audioatlas"],
  description: "Audio Atlas (API search)",
  example: "audio-atlas <prompt>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
