// @generated wudysoft-api — /api/ai/desora
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/desora",
  name: "desora",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Desora",
  kind: "data",
  resp: ["success", "code", "result"]
};

export default {
  name: "desora",
  aliases: [],
  description: "Desora (API ai)",
  example: "desora <url>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
