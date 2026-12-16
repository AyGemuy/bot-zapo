// @generated wudysoft-api — /api/ai/metaso
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/metaso",
  name: "metaso",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Metaso",
  kind: "text",
  resp: ["text", "reference", "recommended", "highlights"]
};

export default {
  name: "metaso",
  aliases: [],
  description: "Metaso (API ai)",
  example: "metaso <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
