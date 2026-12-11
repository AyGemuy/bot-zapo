// @generated wudysoft-api — /api/ai/halodoc
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/halodoc",
  name: "halodoc",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Halodoc",
  kind: "data",
  resp: ["status", "result", "state", "intent"]
};

export default {
  name: "halodoc",
  aliases: [],
  description: "Halodoc (API ai)",
  example: "halodoc <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
