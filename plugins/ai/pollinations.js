// @generated wudysoft-api — /api/ai/pollinations
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pollinations",
  name: "pollinations",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Pollinations",
  kind: "text",
  resp: ["error", "message", "type", "mime", "data"]
};

export default {
  name: "pollinations",
  aliases: [],
  description: "Pollinations (API ai)",
  example: "pollinations",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
