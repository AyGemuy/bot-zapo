// @generated wudysoft-api — /api/ai/stratokit
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/stratokit",
  name: "stratokit",
  params: ["action", "prompt"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Stratokit",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "stratokit",
  aliases: [],
  description: "Stratokit (API ai)",
  example: "stratokit <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
