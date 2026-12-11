// @generated wudysoft-api — /api/ai/muslimai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/muslimai",
  name: "muslimai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Muslimai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "muslimai",
  aliases: [],
  description: "Muslimai (API ai)",
  example: "muslimai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
