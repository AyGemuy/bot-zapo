// @generated wudysoft-api — /api/ai/rudi-animuz
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/rudi-animuz",
  name: "rudi-animuz",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Rudi Animuz",
  kind: "data",
  resp: ["state", "result", "chunks"]
};

export default {
  name: "rudi-animuz",
  aliases: ["rudianimuz"],
  description: "Rudi Animuz (API ai)",
  example: "rudi-animuz <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
