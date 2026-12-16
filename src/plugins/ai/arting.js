// @generated wudysoft-api — /api/ai/arting
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/arting",
  name: "arting",
  params: [
    "action",
    "query",
    "page",
    "pageSize",
    "id",
    "text",
    "init_audio",
    "language",
    "emotion",
    "speed"
  ],
  required: [],
  actions: ["voicemodel", "get", "create", "download"],
  primary: "query",
  image: null,
  title: "Arting",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "arting",
  aliases: [],
  description: "Arting (API ai)",
  example: "arting <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
