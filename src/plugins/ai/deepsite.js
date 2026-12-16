// @generated wudysoft-api — /api/ai/deepsite
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/deepsite",
  name: "deepsite",
  versions: [1, 2],
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Deepsite",
  kind: "text",
  resp: ["success", "result", "raw", "error", "message"]
};

export default {
  name: "deepsite",
  aliases: [],
  description: "Deepsite (API ai) · 2 versi",
  example: "deepsite <prompt> --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
