// @generated wudysoft-api — /api/ai/controllino
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/controllino",
  name: "controllino",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Controllino",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "controllino",
  aliases: [],
  description: "Controllino (API ai)",
  example: "controllino <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
