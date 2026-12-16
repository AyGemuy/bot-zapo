// @generated wudysoft-api — /api/ai/uiuc
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/uiuc",
  name: "uiuc",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "describe"],
  primary: null,
  image: null,
  title: "Uiuc",
  kind: "data",
  resp: ["success", "result"]
};

export default {
  name: "uiuc",
  aliases: [],
  description: "Uiuc (API ai)",
  example: "uiuc",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
