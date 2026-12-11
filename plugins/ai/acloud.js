// @generated wudysoft-api — /api/ai/acloud
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/acloud",
  name: "acloud",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Acloud",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "acloud",
  aliases: [],
  description: "Acloud (API ai)",
  example: "acloud <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
