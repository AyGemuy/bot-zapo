// @generated wudysoft-api — /api/ai/myaiart
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/myaiart",
  name: "myaiart",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Myaiart",
  kind: "data",
  resp: ["result", "taskNo", "prompt", "status", "createAt", "completedAt"]
};

export default {
  name: "myaiart",
  aliases: [],
  description: "Myaiart (API ai)",
  example: "myaiart <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
