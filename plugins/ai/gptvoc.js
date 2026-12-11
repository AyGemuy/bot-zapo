// @generated wudysoft-api — /api/gpt/gptvoc
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "gpt/gptvoc",
  name: "gptvoc",
  params: ["prompt"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Gptvoc",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "gptvoc",
  aliases: [],
  description: "Gptvoc (API gpt)",
  example: "gptvoc <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
