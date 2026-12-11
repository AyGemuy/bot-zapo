// @generated wudysoft-api — /api/ai/beago
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/beago",
  name: "beago",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Beago",
  kind: "data",
  resp: ["error", "result"]
};

export default {
  name: "beago",
  aliases: [],
  description: "Beago (API ai)",
  example: "beago <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
