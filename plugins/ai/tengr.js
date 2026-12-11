// @generated wudysoft-api — /api/ai/tengr
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/tengr",
  name: "tengr",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Tengr",
  kind: "data",
  resp: ["result", "token", "userId", "webId", "taskId"]
};

export default {
  name: "tengr",
  aliases: [],
  description: "Tengr (API ai)",
  example: "tengr <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
