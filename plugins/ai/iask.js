// @generated wudysoft-api — /api/ai/iask
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/iask",
  name: "iask",
  versions: [1, 2, 3, 4],
  params: ["query", "prompt"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Iask",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "iask",
  aliases: [],
  description: "Iask (API ai) · 4 versi",
  example: "iask <prompt> --v 4",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
