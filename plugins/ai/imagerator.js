// @generated wudysoft-api — /api/ai/imagerator
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/imagerator",
  name: "imagerator",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Imagerator",
  kind: "data",
  resp: ["status", "result", "session"]
};

export default {
  name: "imagerator",
  aliases: [],
  description: "Imagerator (API ai)",
  example: "imagerator <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
