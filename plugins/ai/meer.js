// @generated wudysoft-api — /api/ai/meer
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/meer",
  name: "meer",
  params: ["prompt"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Meer",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "meer",
  aliases: [],
  description: "Meer (API ai)",
  example: "meer <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
