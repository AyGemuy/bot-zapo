// @generated wudysoft-api — /api/ai/together
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/together",
  name: "together",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Together",
  kind: "text",
  resp: ["status", "message", "data", "details"]
};

export default {
  name: "together",
  aliases: [],
  description: "Together (API ai)",
  example: "together",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
