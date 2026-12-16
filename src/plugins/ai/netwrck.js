// @generated wudysoft-api — /api/ai/netwrck
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/netwrck",
  name: "netwrck",
  params: ["prompt", "model"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Netwrck",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "netwrck",
  aliases: [],
  description: "Netwrck (API ai)",
  example: "netwrck <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
