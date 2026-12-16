// @generated wudysoft-api — /api/ai/tinfoil
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/tinfoil",
  name: "tinfoil",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Tinfoil",
  kind: "data",
  resp: ["reason", "result", "id"]
};

export default {
  name: "tinfoil",
  aliases: [],
  description: "Tinfoil (API ai)",
  example: "tinfoil <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
