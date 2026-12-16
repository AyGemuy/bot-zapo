// @generated wudysoft-api — /api/ai/squibler
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/squibler",
  name: "squibler",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Squibler",
  kind: "text",
  resp: ["ok", "mode", "message", "result"]
};

export default {
  name: "squibler",
  aliases: [],
  description: "Squibler (API ai)",
  example: "squibler",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
