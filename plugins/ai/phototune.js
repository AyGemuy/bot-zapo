// @generated wudysoft-api — /api/ai/phototune
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/phototune",
  name: "phototune",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Phototune",
  kind: "data",
  resp: ["status", "result"]
};

export default {
  name: "phototune",
  aliases: [],
  description: "Phototune (API ai)",
  example: "phototune",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
