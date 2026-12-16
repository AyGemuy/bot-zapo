// @generated wudysoft-api — /api/ai/photogpt
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/photogpt",
  name: "photogpt",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Photogpt",
  kind: "data",
  resp: ["session_id", "status", "urls", "results"]
};

export default {
  name: "photogpt",
  aliases: [],
  description: "Photogpt (API ai)",
  example: "photogpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
