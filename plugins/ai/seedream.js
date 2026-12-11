// @generated wudysoft-api — /api/ai/seedream
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/seedream",
  name: "seedream",
  versions: [1, 2, 3],
  params: ["action", "prompt"],
  required: [],
  actions: ["generate", "status"],
  primary: "prompt",
  image: null,
  title: "Seedream",
  kind: "image",
  resp: [
    "task_id",
    "success",
    "images",
    "originalUrls",
    "provider",
    "model",
    "taskId",
    "credits",
    "completedAt",
    "details",
    "rawOutput"
  ]
};

export default {
  name: "seedream",
  aliases: [],
  description: "Seedream (API ai) · 3 versi",
  example: "seedream <prompt> --v 3",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
