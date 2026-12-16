// @generated wudysoft-api — /api/ai/vicsee
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/vicsee",
  name: "vicsee",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Vicsee",
  kind: "data",
  resp: ["status", "result", "error", "state"]
};

export default {
  name: "vicsee",
  aliases: [],
  description: "Vicsee (API ai)",
  example: "vicsee <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
