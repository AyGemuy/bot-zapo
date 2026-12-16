// @generated wudysoft-api — /api/ai/dphn
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/dphn",
  name: "dphn",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Dphn",
  kind: "data",
  resp: ["result", "error"]
};

export default {
  name: "dphn",
  aliases: [],
  description: "Dphn (API ai)",
  example: "dphn <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
