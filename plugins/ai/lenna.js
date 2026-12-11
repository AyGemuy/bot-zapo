// @generated wudysoft-api — /api/ai/lenna
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/lenna",
  name: "lenna",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Lenna",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "lenna",
  aliases: [],
  description: "Lenna (API ai)",
  example: "lenna <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
