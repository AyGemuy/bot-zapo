// @generated wudysoft-api — /api/ai/roleai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/roleai",
  name: "roleai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Roleai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "roleai",
  aliases: [],
  description: "Roleai (API ai)",
  example: "roleai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
