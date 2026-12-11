// @generated wudysoft-api — /api/ai/deepseek
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/deepseek",
  name: "deepseek",
  versions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  params: ["prompt", "messages"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Deepseek",
  kind: "data",
  resp: [
    "result",
    "status",
    "chunks",
    "state",
    "success",
    "code",
    "chatId",
    "sessionExpiry",
    "messageCount",
    "isNewSession",
    "isFollowUp",
    "think"
  ]
};

export default {
  name: "deepseek",
  aliases: [],
  description: "Deepseek (API ai) · 10 versi",
  example: "deepseek <prompt> --v 10",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
