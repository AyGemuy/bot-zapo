// @generated wudysoft-api — /api/ai/oiihub
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/oiihub",
  name: "oiihub",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Oiihub",
  kind: "data",
  resp: ["result", "success", "botId", "error"]
};

export default {
  name: "oiihub",
  aliases: [],
  description: "Oiihub (API ai)",
  example: "oiihub <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
