// @generated wudysoft-api — /api/ai/ansari-chat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ansari-chat",
  name: "ansari-chat",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Ansari Chat",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "ansari-chat",
  aliases: ["ansarichat"],
  description: "Ansari Chat (API ai)",
  example: "ansari-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
