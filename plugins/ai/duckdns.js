// @generated wudysoft-api — /api/ai/duckdns
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/duckdns",
  name: "duckdns",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Duckdns",
  kind: "data",
  resp: ["success", "result", "id"]
};

export default {
  name: "duckdns",
  aliases: [],
  description: "Duckdns (API ai)",
  example: "duckdns",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
