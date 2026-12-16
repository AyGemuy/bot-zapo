// @generated wudysoft-api — /api/ai/typli
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/typli",
  name: "typli",
  params: ["prompt", "temperature"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Typli",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "typli",
  aliases: [],
  description: "Typli (API ai)",
  example: "typli <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
