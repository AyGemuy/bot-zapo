// @generated wudysoft-api — /api/ai/morphic
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/morphic",
  name: "morphic",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Morphic",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "morphic",
  aliases: [],
  description: "Morphic (API ai)",
  example: "morphic <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
