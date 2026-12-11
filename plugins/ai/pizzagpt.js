// @generated wudysoft-api — /api/ai/pizzagpt
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pizzagpt",
  name: "pizzagpt",
  params: ["model", "prompt", "proxy"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Pizzagpt",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "pizzagpt",
  aliases: [],
  description: "Pizzagpt (API ai)",
  example: "pizzagpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
