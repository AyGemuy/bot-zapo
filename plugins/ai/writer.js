// @generated wudysoft-api — /api/ai/writer
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/writer",
  name: "writer",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Writer",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "writer",
  aliases: [],
  description: "Writer (API ai)",
  example: "writer <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
