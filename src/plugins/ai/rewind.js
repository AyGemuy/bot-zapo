// @generated wudysoft-api — /api/ai/rewind
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/rewind",
  name: "rewind",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Rewind",
  kind: "data",
  resp: ["status", "result", "models"]
};

export default {
  name: "rewind",
  aliases: [],
  description: "Rewind (API ai)",
  example: "rewind <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
