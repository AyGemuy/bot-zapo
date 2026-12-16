// @generated wudysoft-api — /api/ai/aoyo
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aoyo",
  name: "aoyo",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aoyo",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "aoyo",
  aliases: [],
  description: "Aoyo (API ai)",
  example: "aoyo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
