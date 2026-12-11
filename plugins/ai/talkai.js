// @generated wudysoft-api — /api/ai/talkai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/talkai",
  name: "talkai",
  params: ["type", "message", "model", "temperature", "size", "id"],
  required: ["id"],
  primary: "id",
  image: null,
  title: "Talkai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "talkai",
  aliases: [],
  description: "Talkai (API ai)",
  example: "talkai <id>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
