// @generated wudysoft-api — /api/ai/gptchat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gptchat",
  name: "gptchat",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Gptchat",
  kind: "data",
  resp: ["status", "result", "chunks", "model", "error"]
};

export default {
  name: "gptchat",
  aliases: [],
  description: "Gptchat (API ai)",
  example: "gptchat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
