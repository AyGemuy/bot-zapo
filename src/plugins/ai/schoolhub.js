// @generated wudysoft-api — /api/ai/schoolhub
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/schoolhub",
  name: "schoolhub",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Schoolhub",
  kind: "data",
  resp: ["result", "sessionId", "anonymousUserId", "model", "status"]
};

export default {
  name: "schoolhub",
  aliases: [],
  description: "Schoolhub (API ai)",
  example: "schoolhub <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
