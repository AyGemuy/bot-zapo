// @generated wudysoft-api — /api/ai/imgeditor
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/imgeditor",
  name: "imgeditor",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Imgeditor",
  kind: "data",
  resp: ["result", "taskId", "status", "progress", "createdAt", "completedAt"]
};

export default {
  name: "imgeditor",
  aliases: [],
  description: "Imgeditor (API ai)",
  example: "imgeditor <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
