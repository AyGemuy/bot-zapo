// @generated wudysoft-api — /api/ai/scinito
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/scinito",
  name: "scinito",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Scinito",
  kind: "data",
  resp: ["success", "error", "statusCode", "result"]
};

export default {
  name: "scinito",
  aliases: [],
  description: "Scinito (API ai)",
  example: "scinito <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
