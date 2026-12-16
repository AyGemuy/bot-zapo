// @generated wudysoft-api — /api/ai/multichats
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/multichats",
  name: "multichats",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Multichats",
  kind: "data",
  resp: ["status", "result", "chunks", "state"]
};

export default {
  name: "multichats",
  aliases: [],
  description: "Multichats (API ai)",
  example: "multichats <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
