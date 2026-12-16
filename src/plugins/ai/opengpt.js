// @generated wudysoft-api — /api/ai/opengpt
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/opengpt",
  name: "opengpt",
  params: ["prompt", "uid"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Opengpt",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "opengpt",
  aliases: [],
  description: "Opengpt (API ai)",
  example: "opengpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
