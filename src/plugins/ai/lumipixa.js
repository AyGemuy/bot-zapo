// @generated wudysoft-api — /api/ai/lumipixa
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/lumipixa",
  name: "lumipixa",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Lumipixa",
  kind: "data",
  resp: ["status", "action", "result"]
};

export default {
  name: "lumipixa",
  aliases: [],
  description: "Lumipixa (API ai)",
  example: "lumipixa",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
