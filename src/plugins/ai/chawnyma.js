// @generated wudysoft-api — /api/ai/chawnyma
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chawnyma",
  name: "chawnyma",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chawnyma",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "chawnyma",
  aliases: [],
  description: "Chawnyma (API ai)",
  example: "chawnyma <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
