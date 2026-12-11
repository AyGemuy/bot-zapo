// @generated wudysoft-api — /api/ai/prelulu
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/prelulu",
  name: "prelulu",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Prelulu",
  kind: "data",
  resp: ["status", "action", "result"]
};

export default {
  name: "prelulu",
  aliases: [],
  description: "Prelulu (API ai)",
  example: "prelulu",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
