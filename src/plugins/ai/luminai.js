// @generated wudysoft-api — /api/ai/luminai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/luminai",
  name: "luminai",
  params: [
    "action",
    "content",
    "model",
    "cID",
    "cName",
    "user",
    "web",
    "text",
    "imageUrl",
    "typecode",
    "prompt",
    "apiKey"
  ],
  required: [],
  actions: [
    "imgGen",
    "model",
    "agent",
    "file",
    "session",
    "webSearch",
    "improve",
    "ss2code",
    "naw",
    "duckAi",
    "bard",
    "bingAi",
    "cloudAI"
  ],
  primary: "prompt",
  image: "imageUrl",
  title: "Luminai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "luminai",
  aliases: [],
  description: "Luminai (API ai)",
  example: "luminai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
