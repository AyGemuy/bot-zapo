// @generated wudysoft-api — /api/ai/gptanon
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gptanon",
  name: "gptanon",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Gptanon",
  kind: "data",
  resp: ["status", "result", "chunks", "state", "error"]
};

export default {
  name: "gptanon",
  aliases: [],
  description: "Gptanon (API ai)",
  example: "gptanon <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
