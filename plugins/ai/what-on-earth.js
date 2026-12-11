// @generated wudysoft-api — /api/ai/what-on-earth
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/what-on-earth",
  name: "what-on-earth",
  params: ["query", "offline", "web"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "What On Earth",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "what-on-earth",
  aliases: ["whatonearth"],
  description: "What On Earth (API ai)",
  example: "what-on-earth <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
