// @generated wudysoft-api — /api/ai/aichatting
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aichatting",
  name: "aichatting",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Aichatting",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "aichatting",
  aliases: [],
  description: "Aichatting (API ai)",
  example: "aichatting <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
