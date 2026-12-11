// @generated wudysoft-api — /api/ai/askyt
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/askyt",
  name: "askyt",
  params: ["query", "videoId", "userId", "planType"],
  required: [],
  primary: "query",
  image: null,
  title: "Askyt",
  kind: "data",
  resp: ["success", "result"]
};

export default {
  name: "askyt",
  aliases: [],
  description: "Askyt (API ai)",
  example: "askyt <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
