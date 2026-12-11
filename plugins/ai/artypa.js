// @generated wudysoft-api — /api/ai/artypa
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/artypa",
  name: "artypa",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Artypa",
  kind: "data",
  resp: ["result", "messageId"]
};

export default {
  name: "artypa",
  aliases: [],
  description: "Artypa (API ai)",
  example: "artypa <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
