// @generated wudysoft-api — /api/ai/vosu
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/vosu",
  name: "vosu",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Vosu",
  kind: "data",
  resp: ["state", "result"]
};

export default {
  name: "vosu",
  aliases: [],
  description: "Vosu (API ai)",
  example: "vosu <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
