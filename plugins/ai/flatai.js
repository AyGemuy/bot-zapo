// @generated wudysoft-api — /api/ai/flatai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/flatai",
  name: "flatai",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Flatai",
  kind: "data",
  resp: ["status", "success", "error", "api", "nonce", "cookie", "result", "data", "state"]
};

export default {
  name: "flatai",
  aliases: [],
  description: "Flatai (API ai)",
  example: "flatai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
