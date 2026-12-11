// @generated wudysoft-api — /api/ai/novaimg
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/novaimg",
  name: "novaimg",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Novaimg",
  kind: "text",
  resp: ["success", "message", "taskId", "result"]
};

export default {
  name: "novaimg",
  aliases: [],
  description: "Novaimg (API ai)",
  example: "novaimg",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
