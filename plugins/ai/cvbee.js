// @generated wudysoft-api — /api/ai/cvbee
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/cvbee",
  name: "cvbee",
  params: ["prompt", "sessionId", "fileContent"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Cvbee",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "cvbee",
  aliases: [],
  description: "Cvbee (API ai)",
  example: "cvbee <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
