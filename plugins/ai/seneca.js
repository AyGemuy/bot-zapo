// @generated wudysoft-api — /api/ai/seneca
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/seneca",
  name: "seneca",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Seneca",
  kind: "data",
  resp: ["result", "error"]
};

export default {
  name: "seneca",
  aliases: [],
  description: "Seneca (API ai)",
  example: "seneca <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
