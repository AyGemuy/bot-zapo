// @generated wudysoft-api — /api/ai/fusion
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/fusion",
  name: "fusion",
  params: ["type", "chatText", "command", "userName", "email", "prompt"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Fusion",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "fusion",
  aliases: [],
  description: "Fusion (API ai)",
  example: "fusion <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
