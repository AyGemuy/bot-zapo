// @generated wudysoft-api — /api/ai/genigpt
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/genigpt",
  name: "genigpt",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Genigpt",
  kind: "data",
  resp: ["status", "result", "state"]
};

export default {
  name: "genigpt",
  aliases: [],
  description: "Genigpt (API ai)",
  example: "genigpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
