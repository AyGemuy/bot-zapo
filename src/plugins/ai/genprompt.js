// @generated wudysoft-api — /api/ai/genprompt
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/genprompt",
  name: "genprompt",
  params: ["title"],
  required: ["title"],
  primary: "title",
  image: null,
  title: "Genprompt",
  kind: "data",
  resp: ["success", "code", "result"]
};

export default {
  name: "genprompt",
  aliases: [],
  description: "Genprompt (API ai)",
  example: "genprompt <title>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
