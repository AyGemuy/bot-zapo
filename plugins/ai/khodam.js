// @generated wudysoft-api — /api/ai/khodam
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/khodam",
  name: "khodam",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Khodam",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "khodam",
  aliases: [],
  description: "Khodam (API ai)",
  example: "khodam <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
