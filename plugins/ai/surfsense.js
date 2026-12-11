// @generated wudysoft-api — /api/ai/surfsense
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/surfsense",
  name: "surfsense",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Surfsense",
  kind: "data",
  resp: ["status", "result", "chunks", "state", "messages"]
};

export default {
  name: "surfsense",
  aliases: [],
  description: "Surfsense (API ai)",
  example: "surfsense <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
