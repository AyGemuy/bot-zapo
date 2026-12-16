// @generated wudysoft-api — /api/ai/piax
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/piax",
  name: "piax",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Piax",
  kind: "data",
  resp: ["status", "result", "chunks", "token"]
};

export default {
  name: "piax",
  aliases: [],
  description: "Piax (API ai)",
  example: "piax <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
