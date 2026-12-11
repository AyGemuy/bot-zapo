// @generated wudysoft-api — /api/ai/galichat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/galichat",
  name: "galichat",
  params: ["message", "prompt", "threadId"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Galichat",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "galichat",
  aliases: [],
  description: "Galichat (API ai)",
  example: "galichat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
