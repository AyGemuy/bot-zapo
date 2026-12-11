// @generated wudysoft-api — /api/ai/imagine-ai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/imagine-ai",
  name: "imagine-ai",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Imagine Ai",
  kind: "data",
  resp: ["status", "action", "result"]
};

export default {
  name: "imagine-ai",
  aliases: ["imagineai"],
  description: "Imagine Ai (API ai)",
  example: "imagine-ai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
