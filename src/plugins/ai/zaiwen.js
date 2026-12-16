// @generated wudysoft-api — /api/ai/zaiwen
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/zaiwen",
  name: "zaiwen",
  params: [
    "action",
    "prompt",
    "system",
    "model",
    "id",
    "key",
    "tags",
    "title",
    "instrumental",
    "ratio",
    "seed"
  ],
  required: [],
  actions: ["chat", "draw", "bing", "gemini", "suno"],
  primary: "prompt",
  image: null,
  title: "Zaiwen",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "zaiwen",
  aliases: [],
  description: "Zaiwen (API ai)",
  example: "zaiwen <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
