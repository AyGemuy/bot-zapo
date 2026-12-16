// @generated wudysoft-api — /api/ai/notrack
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/notrack",
  name: "notrack",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Notrack",
  kind: "data",
  resp: ["status", "result", "chunks", "state"]
};

export default {
  name: "notrack",
  aliases: [],
  description: "Notrack (API ai)",
  example: "notrack <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
