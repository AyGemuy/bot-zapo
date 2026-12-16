// @generated wudysoft-api — /api/ai/tuneai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/tuneai",
  name: "tuneai",
  params: ["prompt", "profile", "model"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Tuneai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "tuneai",
  aliases: [],
  description: "Tuneai (API ai)",
  example: "tuneai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
