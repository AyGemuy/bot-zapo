// @generated wudysoft-api — /api/ai/vidguru
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/vidguru",
  name: "vidguru",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Vidguru",
  kind: "data",
  resp: ["status", "result", "error", "state"]
};

export default {
  name: "vidguru",
  aliases: [],
  description: "Vidguru (API ai)",
  example: "vidguru <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
