// @generated wudysoft-api — /api/ai/familypro
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/familypro",
  name: "familypro",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Familypro",
  kind: "data",
  resp: ["success", "validation", "output", "isStreaming", "taskStatus", "data", "error"]
};

export default {
  name: "familypro",
  aliases: [],
  description: "Familypro (API ai)",
  example: "familypro",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
